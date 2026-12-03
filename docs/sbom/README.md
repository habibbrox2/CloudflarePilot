# Software bill of materials

`cloudflarepilot-0.1.0.cdx.json` is the reviewed release SBOM for the M1
foundation. It is a CycloneDX 1.6 JSON document.

## Contents

- Project identity: `CloudflarePilot` 0.1.0, MIT, VCS reference to this repository.
- 1248 npm components resolved from the committed `pnpm-lock.yaml`.
  - 780 marked `scope: required` (production dependency graph).
  - 483 marked `scope: excluded` (development-only).
- Package URLs (`pkg:npm/...`) and license identifiers for 1248 of 1248
  components (100%).
- Dependency relationships restricted to components present in the document.

## How it was produced

```sh
pnpm sbom
# or explicitly
node scripts/generate-sbom.mjs
```

The script:

1. Runs `pnpm licenses list --json --recursive` and the `--prod` variant to map
   `name@version` to a license identifier and to a scope.
2. Runs [Syft](https://github.com/anchore/syft) 1.57.2 against the working
   directory with `**/node_modules/**` excluded. Syft's
   `javascript-lock-cataloger` reads `pnpm-lock.yaml`.
3. Merges license and scope data into the Syft components, drops non-npm
   components (for example GitHub Actions references from workflow files), and
   sorts components for stable diffs.
4. Resolves licenses for optional platform binaries that are not installed on
   the current host (such as `@esbuild/linux-x64` on Windows) from npm registry
   metadata. Pass `--offline` to skip that step.
5. Rejects the artifact if any component lacks a name, version, or package URL,
   or if the output contains a filesystem path (`C:\`, `/Users/`, `/home/`,
   `AppData`, `pnpm-store`).

## Validation

Verified with the official CycloneDX CLI 0.33.1 against the 1.6 schema:

```sh
cyclonedx validate --input-file docs/sbom/cloudflarepilot-0.1.0.cdx.json \
  --input-format json --input-version v1_6 --fail-on-errors
```

Result: `BOM validated successfully.`

## Reproducibility and review

- The component set is derived from `pnpm-lock.yaml`; regenerating after a
  lockfile change is expected to change the component list.
- `metadata.timestamp` changes on every run. Review component and license
  changes rather than the timestamp.
- The file contains no machine paths, usernames, tokens, or registry
  credentials.
- Regenerate and re-validate on every dependency change, and attach the file to
  the release record.

## Known limitations

- Licenses are resolved from `pnpm licenses list` (installed packages) and npm
  registry metadata (uninstalled optional binaries). Syft does not read license
  files from the tarball in this configuration; the separate
  [special-license review](../licensing/license-review-2026-12-03.md) inspects
  those files directly.
- The SBOM covers npm dependencies only. Native Android/iOS build outputs,
  Expo/EAS generated artifacts, and store bundles are not represented.
- CycloneDX `scope` here distinguishes production from development-only
  packages, not vulnerability exposure.
