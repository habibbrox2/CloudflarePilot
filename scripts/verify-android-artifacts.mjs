#!/usr/bin/env node
/**
 * verify-android-artifacts.mjs
 *
 * Validates signed Android release artifacts before tagging a release.
 * - APK and AAB must exist and be non-empty.
 * - Correct file extensions.
 * - Best-effort signature verification when `apksigner` / `jarsigner` are on PATH
 *   (does not print or expose any keystore secrets).
 *
 * Usage: node scripts/verify-android-artifacts.mjs <app-release.apk> <app-release.aab>
 * Exit non-zero on any required check failure.
 */
import { existsSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";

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
  return r.status === 0;
}

function run(cmd, argv, label) {
  const r = spawnSync(cmd, argv, { encoding: "utf8" });
  if (r.error || r.status !== 0) {
    errors.push(`${label}: failed`);
    if (r.stdout) console.error(r.stdout);
    if (r.stderr) console.error(r.stderr);
    return;
  }
  console.log(`${label}: OK`);
}

// Best-effort signature verification (no secrets printed).
if (which("apksigner") && existsSync(apk)) {
  run("apksigner", ["verify", "--verbose", "--print-certs", apk], "apksigner verify APK");
} else {
  console.log("apksigner not on PATH; skipped APK signature check (artifact presence still enforced)");
}
if (which("jarsigner") && existsSync(aab)) {
  run("jarsigner", ["-verify", "-verbose", aab], "jarsigner verify AAB");
} else {
  console.log("jarsigner not on PATH; skipped AAB signature check (artifact presence still enforced)");
}

if (errors.length) {
  console.error("\nArtifact verification FAILED:");
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
console.log("\nArtifact verification passed.");
