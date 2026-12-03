# Dependency license inventory — 2026-12-03

## Scope and method

- Repository: `habibbrox2/CloudflarePilot`
- Branch: `main`
- Lockfile: `pnpm-lock.yaml` (lockfile format v9)
- Package manager used for the scan: pnpm 11.28.0
- Scanner: pnpm's lockfile-aware `licenses list --json --recursive`
- CI run: [Run #19](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47102170495)
- Artifact: `dependency-license-reports/all.json`

The scan enumerated 468 resolved third-party package/license entries across the workspace dependency graph. The scanner reported no `UNKNOWN`, `UNLICENSED`, or `NOASSERTION` third-party license identifiers. The private CloudflarePilot workspace packages are not third-party dependencies.

## License distribution

| License identifier | Package entries |
| --- | ---: |
| MIT | 423 |
| ISC | 20 |
| Apache-2.0 | 5 |
| BSD-3-Clause | 4 |
| BSD-2-Clause | 3 |
| BlueOak-1.0.0 | 3 |
| Unlicense | 2 |
| MPL-2.0 | 2 |
| Python-2.0 | 1 |
| CC-BY-4.0 | 1 |
| 0BSD | 1 |
| MIT OR Apache-2.0 | 1 |
| BSD-3-Clause OR GPL-2.0 | 1 |
| MIT OR CC0-1.0 | 1 |
| **Total** | **468** |

## Items requiring explicit release review

| Package | Reported license | Review action |
| --- | --- | --- |
| `lightningcss`, `lightningcss-linux-x64-gnu` | MPL-2.0 | Confirm distribution obligations and preserve required notices/source availability for any modified MPL-covered files |
| `node-forge` | BSD-3-Clause OR GPL-2.0 | Confirm the BSD-3-Clause option is applicable to the exact distributed package and retain its notice |
| `caniuse-lite` | CC-BY-4.0 | Preserve attribution in the distributed notices where required |
| `big-integer`, `stream-buffers` | Unlicense | Verify package license text and distribution treatment |
| `graceful-fs`, `minimatch`, `sax` | BlueOak-1.0.0 | Review license terms and include required notices |
| `argparse` | Python-2.0 | Preserve the package's license notice |

## Limitations

This is a package-metadata inventory, not a legal opinion or a complete binary/SBOM audit. The scanner reads resolved package metadata and does not prove that every shipped package, bundled asset, font, native binary, or generated artifact has the correct notice in its distribution. The exact license files for the items above and any bundled non-code assets must be inspected before a public release.

## Status

- [x] Resolve and commit the workspace lockfile
- [x] Inventory resolved dependency license identifiers
- [x] Archive the full CI license report
- [ ] Manually inspect special-license package files and shipped asset notices
- [ ] Generate and review a release SBOM
