#!/usr/bin/env node
/**
 * Build the release CycloneDX SBOM.
 *
 * Component inventory comes from Syft (anchore/syft) reading the committed pnpm
 * lockfile, so the BOM describes the resolved dependency graph rather than a
 * hand-maintained list. License identifiers come from `pnpm licenses list`,
 * which reads the installed packages. Scope (production vs development) is
 * derived from the same command run with --prod. Optional platform binaries that
 * are not installed on the build host (for example @esbuild/linux-x64 on
 * Windows) are resolved from npm registry metadata instead.
 *
 * Usage:
 *   node scripts/generate-sbom.mjs
 *   node scripts/generate-sbom.mjs --out docs/sbom/cloudflarepilot-0.1.0.cdx.json
 *   node scripts/generate-sbom.mjs --offline          # skip registry lookups
 *   node scripts/generate-sbom.mjs --raw syft-raw.json
 *
 * Requirements: pnpm (or Corepack) on PATH, Syft on PATH or SYFT_BIN set.
 *
 * The output contains no filesystem paths, usernames, or credentials.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PROJECT_NAME = "CloudflarePilot";
const PROJECT_VERSION = "0.1.0";

function parseArgs(argv) {
  const args = {
    out: "docs/sbom/cloudflarepilot-0.1.0.cdx.json",
    raw: null,
    offline: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--out" && argv[i + 1]) {
      args.out = argv[i + 1];
      i += 1;
    } else if (token === "--raw" && argv[i + 1]) {
      args.raw = argv[i + 1];
      i += 1;
    } else if (token === "--offline") {
      args.offline = true;
    } else {
      throw new Error(`Unknown argument: ${token}`);
    }
  }
  return args;
}

function quoteArgument(value) {
  const text = String(value);
  if (!/[\s"]/.test(text)) {
    return text;
  }
  return `"${text.replace(/"/g, '\\"')}"`;
}

function run(command, args) {
  const options = {
    cwd: projectRoot,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  };
  if (process.platform === "win32" && !/\.exe$/i.test(command)) {
    // pnpm, corepack and winget-installed tools are .cmd shims on Windows.
    const commandLine = [command, ...args].map(quoteArgument).join(" ");
    return execFileSync(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", commandLine], options);
  }
  return execFileSync(command, args, options);
}

function stripAnsi(value) {
  return value.replace(/\u001B\[[0-9;]*m/g, "");
}

function readJson(stdout) {
  const cleaned = stripAnsi(stdout);
  const start = cleaned.indexOf("{");
  if (start === -1) {
    throw new Error(`Expected JSON output, received:\n${cleaned.slice(0, 800)}`);
  }
  return JSON.parse(cleaned.slice(start));
}

let pnpmPrefix = null;

/**
 * pnpm may only be reachable through Corepack (the repository pins its version
 * with packageManager). Prefer a direct pnpm on PATH, then fall back to
 * `corepack pnpm`.
 */
function pnpmCommand(args) {
  if (!pnpmPrefix) {
    if (process.env.PNPM_BIN) {
      pnpmPrefix = [process.env.PNPM_BIN];
    } else {
      try {
        run("pnpm", ["--version"]);
        pnpmPrefix = ["pnpm"];
      } catch {
        run("corepack", ["pnpm", "--version"]);
        pnpmPrefix = ["corepack", "pnpm"];
      }
    }
  }
  return { command: pnpmPrefix[0], args: [...pnpmPrefix.slice(1), ...args] };
}

function licenseList(extraArgs) {
  const invocation = pnpmCommand(["licenses", "list", "--json", "--recursive", ...extraArgs]);
  const grouped = readJson(run(invocation.command, invocation.args));
  const entries = [];
  for (const [group, packages] of Object.entries(grouped)) {
    for (const pkg of packages) {
      for (const version of pkg.versions) {
        entries.push({ key: `${pkg.name}@${version}`, license: pkg.license ?? group });
      }
    }
  }
  return entries;
}

function toLicenseEntry(identifier) {
  const expression = String(identifier).trim().replace(/^\((.*)\)$/, "$1");
  if (/\s|\bOR\b|\bAND\b|\bWITH\b/.test(expression)) {
    return { expression };
  }
  return { license: { id: expression } };
}

async function registryLicense(name, version) {
  const url = `https://registry.npmjs.org/${encodeURIComponent(name).replace(/^%40/, "@")}/${version}`;
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`registry ${response.status}`);
  }
  const metadata = await response.json();
  const license = typeof metadata.license === "string" ? metadata.license : metadata.license?.type;
  if (!license) {
    throw new Error("registry entry has no license field");
  }
  return license;
}

async function enrichFromRegistry(components) {
  const pending = components.filter((component) => !component.licenses);
  const concurrency = 8;
  let cursor = 0;
  async function worker() {
    while (cursor < pending.length) {
      const component = pending[cursor];
      cursor += 1;
      try {
        const license = await registryLicense(component.name, component.version);
        component.licenses = [toLicenseEntry(license)];
        component.properties = component.properties.map((property) =>
          property.name === "cloudflarepilot:license-source"
            ? { ...property, value: "npm registry metadata" }
            : property,
        );
      } catch {
        // Leave the component without license metadata and let the summary
        // report it. A missing registry entry must not break the build.
      }
    }
  }
  await Promise.allSettled(Array.from({ length: concurrency }, worker));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const syftBin = process.env.SYFT_BIN || "syft";

  const allLicenses = licenseList([]);
  const prodLicenses = licenseList(["--prod"]);
  const licenseByKey = new Map(allLicenses.map((entry) => [entry.key, entry.license]));
  const prodKeys = new Set(prodLicenses.map((entry) => entry.key));

  let rawPath = args.raw ? resolve(args.raw) : null;
  let temporaryRaw = false;
  if (!rawPath) {
    rawPath = resolve(tmpdir(), `cloudflarepilot-syft-${process.pid}.json`);
    temporaryRaw = true;
    run(syftBin, [
      "scan",
      "dir:.",
      "-o",
      `cyclonedx-json=${rawPath}`,
      "--exclude",
      "**/node_modules/**",
      "--source-name",
      PROJECT_NAME,
      "--source-version",
      PROJECT_VERSION,
    ]);
  }

  const raw = JSON.parse(readFileSync(rawPath, "utf8"));
  if (temporaryRaw) {
    rmSync(rawPath, { force: true });
  }

  const components = (raw.components ?? [])
    .filter((component) => component.type === "library")
    // The BOM describes the npm dependency graph. Syft also reports GitHub
    // Actions references from workflow files; those are pinned separately.
    .filter((component) => (component.purl ?? "").startsWith("pkg:npm/"))
    .map((component) => {
      const key = `${component.name}@${component.version}`;
      const known = licenseByKey.get(key);
      const next = {
        type: "library",
        "bom-ref": component.purl ?? key,
        name: component.name,
        version: component.version,
        scope: prodKeys.has(key) ? "required" : "excluded",
      };
      if (component.purl) {
        next.purl = component.purl;
      }
      if (known) {
        next.licenses = [toLicenseEntry(known)];
      }
      next.properties = [
        { name: "cloudflarepilot:license-source", value: known ? "pnpm licenses list" : "unavailable" },
        { name: "cloudflarepilot:scope-source", value: "pnpm licenses list --prod" },
      ];
      return next;
    });

  if (!args.offline) {
    await enrichFromRegistry(components);
  }

  components.sort((left, right) => {
    const nameOrder = left.name.localeCompare(right.name);
    return nameOrder !== 0 ? nameOrder : left.version.localeCompare(right.version);
  });

  const withoutLicense = components.filter((component) => !component.licenses);
  const bomRefs = new Set(components.map((component) => component["bom-ref"]));
  const dependencies = (raw.dependencies ?? []).map((dependency) => ({
    ref: dependency.ref,
    dependsOn: (dependency.dependsOn ?? []).filter((ref) => bomRefs.has(ref)),
  }));

  const sbom = {
    bomFormat: "CycloneDX",
    specVersion: "1.6",
    version: 1,
    metadata: {
      timestamp: new Date().toISOString(),
      tools: {
        components: [
          {
            type: "application",
            name: "syft",
            version: raw.metadata?.tools?.components?.[0]?.version ?? "unknown",
          },
        ],
      },
      authors: [{ name: "CloudflarePilot contributors" }],
      component: {
        type: "application",
        "bom-ref": "cloudflarepilot",
        name: PROJECT_NAME,
        version: PROJECT_VERSION,
        description:
          "Independent cross-platform Cloudflare management application (Android, iOS, Web).",
        licenses: [{ license: { id: "MIT" } }],
        externalReferences: [{ type: "vcs", url: "https://github.com/habibbrox2/CloudflarePilot" }],
      },
      properties: [
        {
          name: "cloudflarepilot:sbom:scope-legend",
          value: "required = production dependency, excluded = development-only",
        },
        { name: "cloudflarepilot:sbom:source", value: "pnpm-lock.yaml via Syft javascript-lock-cataloger" },
        { name: "cloudflarepilot:sbom:license-source", value: "pnpm licenses list --json --recursive" },
        { name: "cloudflarepilot:sbom:generator", value: "scripts/generate-sbom.mjs" },
      ],
    },
    components,
    dependencies,
  };

  // Guard rails: fail loudly instead of publishing a leaky or broken BOM.
  const serialized = JSON.stringify(sbom);
  const leakPatterns = [/[A-Za-z]:\\\\/, /\/Users\//, /\/home\//, /AppData/i, /pnpm-store/i];
  for (const pattern of leakPatterns) {
    if (pattern.test(serialized)) {
      throw new Error(`SBOM contains a filesystem path matching ${pattern}`);
    }
  }
  for (const component of components) {
    if (!component.purl || !component.version || !component["bom-ref"]) {
      throw new Error(`Incomplete component entry: ${component.name}`);
    }
  }

  const outPath = resolve(projectRoot, args.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(sbom, null, 2)}\n`, "utf8");

  const production = components.filter((component) => component.scope === "required").length;
  const coverage = ((components.length - withoutLicense.length) / components.length) * 100;
  console.log(`SBOM written: ${args.out}`);
  console.log(
    `Components: ${components.length} (production: ${production}, development-only: ${components.length - production})`,
  );
  console.log(`License metadata: ${components.length - withoutLicense.length}/${components.length} (${coverage.toFixed(1)}%)`);
  if (withoutLicense.length > 0) {
    console.log(`Unknown license (${withoutLicense.length}):`);
    for (const component of withoutLicense.slice(0, 25)) {
      console.log(`  - ${component.name}@${component.version}`);
    }
  }
}

await main();
