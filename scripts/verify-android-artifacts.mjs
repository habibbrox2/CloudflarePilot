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

let apkCertSha = null;
let aabCertSha = null;

// APK: apksigner is the authoritative v1/v2/v3/v4 verifier.
const apksigner = which("apksigner") ? "apksigner" : findInSdk("apksigner");
if (apksigner && existsSync(apk)) {
  const out = run(apksigner, ["verify", "--verbose", "--print-certs", apk], "apksigner verify APK");
  if (out !== null) {
    console.log("apksigner verify APK: OK");
    const dn = /Signer #1 certificate DN:\s*(.+)/.exec(out)?.[1]?.trim();
    const sha = /Signer #1 certificate SHA-256 digest:\s*([0-9a-fA-F]+)/.exec(out)?.[1];
    if (dn) {
      console.log(`APK signer DN: ${dn}`);
      if (/Android Debug/i.test(dn)) {
        errors.push("APK is signed with the Android debug key");
      }
    }
    apkCertSha = normSha(sha) || null;
  }
} else {
  console.log("apksigner not found; skipped APK signature check (artifact presence still enforced)");
}

// AAB: keytool -printcert -jarfile verifies the JAR signature and shows the
// signing certificate. (jarsigner -verify can exit 0 for unsigned archives.)
const keytool = findJdkTool("keytool");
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
