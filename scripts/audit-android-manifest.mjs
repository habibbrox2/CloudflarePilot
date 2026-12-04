#!/usr/bin/env node
/**
 * Audit the permissions declared by the final Android APK.
 * Requires Android SDK apkanalyzer (PATH or ANDROID_HOME/cmdline-tools).
 */
import { existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const apk = resolve(process.argv[2] ?? "");
const expectedPackage = "online.broxlab.cloudflarepilot";
const blocked = new Set([
  "android.permission.READ_SMS", "android.permission.RECEIVE_SMS",
  "android.permission.SEND_SMS", "android.permission.READ_CALL_LOG",
  "android.permission.WRITE_CALL_LOG", "android.permission.PROCESS_OUTGOING_CALLS",
  "android.permission.READ_CONTACTS", "android.permission.WRITE_CONTACTS",
  "android.permission.CALL_PHONE", "android.permission.ANSWER_PHONE_CALLS",
  "android.permission.RECORD_AUDIO", "android.permission.CAMERA",
  "android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_BACKGROUND_LOCATION", "android.permission.READ_PHONE_STATE",
  "android.permission.READ_PHONE_NUMBERS", "android.permission.GET_ACCOUNTS",
  "android.permission.BODY_SENSORS", "android.permission.BODY_SENSORS_BACKGROUND",
  "android.permission.READ_CALENDAR", "android.permission.WRITE_CALENDAR",
]);

if (!process.argv[2] || !existsSync(apk) || statSync(apk).size === 0) {
  throw new Error("A non-empty release APK path is required");
}

function resolveAnalyzer() {
  const names = [process.platform === "win32" ? "apkanalyzer.bat" : "apkanalyzer"];
  const candidates = [
    process.env.APKANALYZER,
    process.env.ANDROID_HOME && join(process.env.ANDROID_HOME, "cmdline-tools", "latest", "bin", names[0]),
    process.env.ANDROID_SDK_ROOT && join(process.env.ANDROID_SDK_ROOT, "cmdline-tools", "latest", "bin", names[0]),
    "apkanalyzer",
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (candidate === "apkanalyzer") {
      const probe = spawnSync(candidate, ["--version"], { encoding: "utf8" });
      if (!probe.error && probe.status === 0) return candidate;
    } else if (existsSync(candidate)) return candidate;
  }
  throw new Error("apkanalyzer not found; Android SDK command-line tools are required");
}
function run(analyzer, args) {
  const r = spawnSync(analyzer, args, { encoding: "utf8", shell: process.platform === "win32" && analyzer.endsWith(".bat") });
  if (r.error || r.status !== 0) throw new Error(`apkanalyzer ${args[0]} failed: ${r.stderr || r.error?.message || "unknown error"}`);
  return r.stdout.trim();
}

const analyzer = resolveAnalyzer();
const packageId = run(analyzer, ["manifest", "application-id", apk]);
if (packageId !== expectedPackage) throw new Error(`Unexpected application ID: ${packageId}; expected ${expectedPackage}`);
const raw = run(analyzer, ["manifest", "permissions", apk]);
const permissions = [...new Set(raw.split(/\r?\n/).map((p) => p.trim()).filter(Boolean))].sort();
const violations = permissions.filter((p) => blocked.has(p));
console.log(`APK application ID: ${packageId}`);
console.log(`Declared permissions (${permissions.length}):`);
for (const p of permissions) console.log(`- ${p}`);
if (violations.length) {
  console.error("\nBlocked permissions found:");
  for (const p of violations) console.error(`- ${p}`);
  process.exit(1);
}
console.log("Android manifest permission audit passed.");
