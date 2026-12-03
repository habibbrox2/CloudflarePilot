#!/usr/bin/env node
/**
 * Auto-version bump. Reads apps/mobile/app.json `expo.version`, computes the
 * next semantic version, considers existing `vX.Y.Z` git tags, writes the new
 * version back to apps/mobile/app.json (`expo.version`, `expo.android.versionCode+1`)
 * and apps/mobile/package.json, and prints `next=<version>`.
 *
 * No force-push, no history rewriting; caller commits + tags + pushes.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(process.cwd());

function parse(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(String(v || "0.1.0"));
  return { major: +m[1], minor: +m[2], patch: +m[3] };
}
function fmt({ major, minor, patch }) {
  return `${major}.${minor}.${patch}`;
}

const appPath = resolve(root, "apps/mobile/app.json");
const pkgPath = resolve(root, "apps/mobile/package.json");
const app = JSON.parse(readFileSync(appPath, "utf8"));
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));

let base = parse(app?.expo?.version || pkg?.version || "0.1.0");

// consider existing tags so we never collide
let tagged = [];
try {
  tagged = execFileSync("git", ["tag", "-l", "v*.*.*"], { encoding: "utf8" })
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((t) => parse(t.replace(/^v/, "")));
} catch {
  tagged = [];
}
const maxTagged = tagged.reduce(
  (acc, v) => (v.major > acc.major || (v.major === acc.major && v.minor > acc.minor) || (v.major === acc.major && v.minor === acc.minor && v.patch > acc.patch) ? v : acc),
  { major: 0, minor: 0, patch: 0 },
);
if (maxTagged.major > base.major || (maxTagged.major === base.major && maxTagged.minor > base.minor) || (maxTagged.major === base.major && maxTagged.minor === base.minor && maxTagged.patch > base.patch)) {
  base = maxTagged;
}

const next = fmt({ major: base.major, minor: base.minor, patch: base.patch + 1 });

app.expo = app.expo || {};
app.expo.version = next;
app.expo.android = app.expo.android || {};
app.expo.android.versionCode = (app.expo.android.versionCode ?? 0) + 1;

writeFileSync(appPath, `${JSON.stringify(app, null, 2)}\n`, "utf8");
pkg.version = next;
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 4)}\n`, "utf8");

// also expose for GitHub Actions outputs
if (process.env.GITHUB_OUTPUT) {
  writeFileSync(process.env.GITHUB_OUTPUT, `next=${next}\n`, { flag: "a" });
}
console.log(`next=${next}`);
