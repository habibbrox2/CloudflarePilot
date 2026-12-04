#!/usr/bin/env node
/**
 * verify-android-artifacts.mjs
 *
 * Validates signed Android release artifacts before tagging a release.
 * - APK and AAB must exist and be non-empty.
 * - Correct file extensions.
 * - Resolves `apksigner` (PATH or Android SDK build-tools) and `keytool`
 *   (PATH or JAVA_HOME) so signature checks actually run on CI instead of
 *   silently being skipped.
 * - Rejects artifacts signed with the Android debug key.
 * - Confirms the APK and AAB are signed by the same certificate when both
 *   digests can be read.
 *
 * Never prints keystore passwords or secret values; certificate subjects and
 * public digests are not secret.
 *
 * Usage: node scripts/verify-android-artifacts.mjs <app-release.apk> <app-release.aab>
 * Exit non-zero on any required check failure.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("usage: node scripts/verify-android-artifacts.mjs <apk> <aab>");
  process.exit(2);
}

const [apk, aab] = args;
const errors = [];

function checkArtifact(path, ext, label) {
  if (!path.endsWith(ext)) {
    errors.push(`${label}: unexpected extension (expected ${ext}): ${path}`);
  }
  if (!existsSync(path)) {
    errors.push(`${label}: missing: ${path}`);
    return;
  }
  const size = statSync(path).size;
  if (size <= 0) {
    errors.push(`${label}: empty: ${path}`);
  }
  console.log(`${label}: present size=${size} ${path}`);
}

checkArtifact(apk, ".apk", "APK");
checkArtifact(aab, ".aab", "AAB");

function which(cmd) {
  const r = spawnSync(process.platform === "win32" ? "where" : "command", [
    process.platform === "win32" ? cmd : "-v",
    ...(process.platform === "win32" ? [] : [cmd]),
  ], { shell: process.platform !== "win32", encoding: "utf8" });
  return r.status === 0 && String(r.stdout || "").trim().length > 0;
}

function compareVersions(a, b) {
  const pa = a.split(/[^\d]+/).filter(Boolean).map(Number);
  const pb = b.split(/[^\d]+/).filter(Boolean).map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

function sdkRoots() {
  const roots = [];
  for (const key of ["ANDROID_HOME", "ANDROID_SDK_ROOT"]) {
    if (process.env[key]) roots.push(process.env[key]);
  }
  const localProperties = "apps/mobile/android/local.properties";
  if (existsSync(localProperties)) {
    const match = /^sdk\.dir=(.*)$/m.exec(readFileSync(localProperties, "utf8"));
    if (match) {
      // local.properties escapes ":" and "\" on Windows.
      roots.push(match[1].replace(/\\([:\\])/g, "$1").trim());
    }
  }
  return [...new Set(roots)];
}

function findInSdk(tool) {
  const exts = process.platform === "win32" ? [".bat", ".cmd", ".exe", ""] : [""];
  for (const root of sdkRoots()) {
    const buildTools = join(root, "build-tools");
    if (!existsSync(buildTools)) continue;
    const versions = readdirSync(buildTools).sort(compareVersions).reverse();
    for (const version of versions) {
      for (const ext of exts) {
        const candidate = join(buildTools, version, `${tool}${ext}`);
        if (existsSync(candidate)) return candidate;
      }
    }
  }
  return null;
}

function findJdkTool(tool) {
  const exts = process.platform === "win32" ? [".exe", ".bat", ""] : [""];
  if (process.env.JAVA_HOME) {
    for (const ext of exts) {
      const candidate = join(process.env.JAVA_HOME, "bin", `${tool}${ext}`);
      if (existsSync(candidate)) return candidate;
    }
  }
  return which(tool) ? tool : null;
}

function run(cmd, argv, label) {
  const r = spawnSync(cmd, argv, {
    encoding: "utf8",
    shell: process.platform === "win32" && /\.(bat|cmd)$/i.test(cmd),
  });
  if (r.error || r.status !== 0) {
    errors.push(`${label}: failed`);
    if (r.error) console.error(`${label}: ${r.error.message}`);
    if (r.stdout) console.error(r.stdout);
    if (r.stderr) console.error(r.stderr);
    return null;
  }
  return `${r.stdout || ""}\n${r.stderr || ""}`;
}

function normSha(value) {
  return String(value || "").replace(/[^0-9a-fA-F]/g, "").toLowerCase();
}

function sha256Hex(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

/**
 * Reads the signing certificate (DER) from the APK Signing Block (v2 id
 * 0x7109871a). apksigner's text output differs between build-tools versions,
 * so the certificate is read directly; all integers in the block are
 * little-endian.
 */
function readApkV2Certificate(apkPath) {
  try {
    const buf = readFileSync(apkPath);
    const magic = Buffer.from("APK Sig Block 42");
    const magicAt = buf.lastIndexOf(magic);
    if (magicAt < 24) return null;

    const size = Number(buf.readBigUInt64LE(magicAt - 8));
    const blockStart = magicAt + 16 - (size + 8);
    if (blockStart < 0 || blockStart + 8 > magicAt) return null;
    if (Number(buf.readBigUInt64LE(blockStart)) !== size) return null;

    const pairsEnd = magicAt - 8;
    let p = blockStart + 8;
    let v2 = null;
    while (p + 8 <= pairsEnd) {
      const len = Number(buf.readBigUInt64LE(p));
      if (len < 4 || p + 8 + len > pairsEnd + 8) return null;
      const id = buf.readUInt32LE(p + 8);
      if (id === 0x7109871a) v2 = buf.subarray(p + 12, p + 8 + len);
      p += 8 + len;
    }
    if (!v2 || v2.length < 4) return null;

    let o = 0;
    const u32 = () => {
      if (o + 4 > v2.length) throw new Error("truncated");
      const v = v2.readUInt32LE(o);
      o += 4;
      return v;
    };

    const signersLen = u32();
    const signersEnd = o + signersLen;
    while (o < signersEnd) {
      const signerLen = u32();
      const signerEnd = o + signerLen;
      const signedDataLen = u32();
      const signedDataEnd = o + signedDataLen;
      const digestsLen = u32();
      o += digestsLen;
      const certsLen = u32();
      const certsEnd = o + certsLen;
      if (o < certsEnd) {
        const certLen = u32();
        if (certLen > 0 && o + certLen <= v2.length) {
          return Buffer.from(v2.subarray(o, o + certLen));
        }
        o = certsEnd;
      }
      o = Math.max(o, signedDataEnd);
      o = Math.max(o, signerEnd);
    }
  } catch {
    return null;
  }
  return null;
}

let apkCertSha = null;
let aabCertSha = null;

const keytool = findJdkTool("keytool");

// APK: read the v2 signing certificate from the APK Signing Block directly.
// This does not depend on apksigner's build-tools-specific text output.
if (existsSync(apk)) {
  const apkCertificate = readApkV2Certificate(apk);
  if (apkCertificate) {
    apkCertSha = sha256Hex(apkCertificate);
    console.log(`APK signing certificate SHA-256: ${apkCertSha}`);
    if (apkCertificate.includes(Buffer.from("Android Debug"))) {
      errors.push("APK is signed with the Android debug key");
    }
  }
}

// apksigner is the authoritative v1/v2/v3/v4 signature verifier.
const apksigner = which("apksigner") ? "apksigner" : findInSdk("apksigner");
if (apksigner && existsSync(apk)) {
  const out = run(apksigner, ["verify", "--verbose", "--print-certs", apk], "apksigner verify APK");
  if (out !== null) {
    console.log("apksigner verify APK: OK");
    const dn = /Signer #1 certificate DN:\s*(.+)/i.exec(out)?.[1]?.trim();
    const sha = /Signer #1 certificate SHA-?256 digest:\s*([0-9a-fA-F:]+)/i.exec(out)?.[1];
    if (dn) {
      console.log(`APK signer DN: ${dn}`);
      if (/Android Debug/i.test(dn)) {
        errors.push("APK is signed with the Android debug key");
      }
    }
    apkCertSha = apkCertSha || normSha(sha) || null;
  }
} else {
  console.log("apksigner not found; skipped apksigner verification (v2 certificate digest still checked)");
}

// Fallback for v1-only APKs: read the JAR signing certificate with keytool.
if (!apkCertSha && keytool && existsSync(apk)) {
  const out = run(keytool, ["-printcert", "-jarfile", apk], "keytool -printcert APK");
  if (out !== null) {
    const owner = /Owner:\s*(.+)/.exec(out)?.[1]?.trim();
    if (owner) {
      console.log(`APK signer: ${owner}`);
      if (/Android Debug/i.test(owner)) {
        errors.push("APK is signed with the Android debug key");
      }
    }
    apkCertSha = normSha(/SHA256:\s*([0-9A-Fa-f:]+)/.exec(out)?.[1]) || null;
    if (apkCertSha) console.log(`APK signing certificate SHA-256: ${apkCertSha}`);
  }
}

if (!apkCertSha) {
  errors.push("APK: could not read a signing certificate");
}

// AAB: keytool -printcert -jarfile verifies the JAR signature and shows the
// signing certificate. (jarsigner -verify can exit 0 for unsigned archives.)
if (keytool && existsSync(aab)) {
  const out = run(keytool, ["-printcert", "-jarfile", aab], "keytool -printcert AAB");
  if (out !== null) {
    console.log("keytool -printcert AAB: OK");
    const owner = /Owner:\s*(.+)/.exec(out)?.[1]?.trim();
    const sha = /SHA256:\s*([0-9A-Fa-f:]+)/.exec(out)?.[1];
    if (owner) {
      console.log(`AAB signer: ${owner}`);
      if (/Android Debug/i.test(owner)) {
        errors.push("AAB is signed with the Android debug key");
      }
    }
    aabCertSha = normSha(sha) || null;
  }
} else {
  console.log("keytool not found; skipped AAB signature check (artifact presence still enforced)");
}

// Same version + same signing identity for APK and AAB is a release invariant.
if (apkCertSha && aabCertSha) {
  if (apkCertSha !== aabCertSha) {
    errors.push("APK and AAB signing certificates do not match");
  } else {
    console.log("APK and AAB signing certificates match");
  }
}

if (errors.length) {
  console.error("\nArtifact verification FAILED:");
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
console.log("\nArtifact verification passed.");
