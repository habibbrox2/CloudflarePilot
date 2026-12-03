# Dependency security and license audit — 2026-12-03

## Scope and method

- Repository: `habibbrox2/CloudflarePilot`
- Branch: `main`
- Package manager: pnpm 10.28.2 for installation; pnpm 11.28.0 for the lockfile-aware license scan
- Lockfile: `pnpm-lock.yaml` (format v9)
- Latest successful CI: [Run #24](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47103091647)
- Vulnerability report artifact: [dependency-security-report](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47103091647/artifacts/15716887179)
- License report artifact: [dependency-license-reports](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47103091647/artifacts/15716531722)

## Vulnerability audit

The initial `pnpm audit` found two Moderate advisories affecting the same transitive dependency:

| Package path | Previous version | Advisory | Fix |
| --- | ---: | --- | --- |
| `apps/mobile → expo → @expo/fingerprint → minimatch` | 10.2.6 | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | minimatch 11.0.1+ |
| `apps/mobile → expo → @expo/fingerprint → minimatch` | 10.2.6 | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | minimatch 11.0.8+ |

Both were remediated using an exact pnpm override in the workspace root:

```json
{
  "pnpm": {
    "overrides": {
      "minimatch": "11.0.8"
    }
  }
}
```

The regenerated lockfile resolves `minimatch@11.0.8`. CI Run #24 then completed `pnpm audit --audit-level=high` successfully and archived a fresh JSON report. The report contains 600 dependency nodes and zero advisories at every severity:

| Severity | Findings after remediation |
| --- | ---: |
| Info | 0 |
| Low | 0 |
| Moderate | 0 |
| High | 0 |
| Critical | 0 |
| **Total** | **0** |

## License inventory

The lockfile-aware `pnpm licenses list --json --recursive` scan enumerated 469 resolved third-party package/license entries across the workspace dependency graph. It reported no `UNKNOWN`, `UNLICENSED`, or `NOASSERTION` third-party license identifiers. Private CloudflarePilot workspace packages are not third-party dependencies.

| License identifier | Package entries |
| --- | ---: |
| MIT | 423 |
| ISC | 20 |
| Apache-2.0 | 5 |
| BSD-3-Clause | 4 |
| BlueOak-1.0.0 | 4 |
| BSD-2-Clause | 3 |
| Unlicense | 2 |
| MPL-2.0 | 2 |
| Python-2.0 | 1 |
| CC-BY-4.0 | 1 |
| 0BSD | 1 |
| MIT OR Apache-2.0 | 1 |
| BSD-3-Clause OR GPL-2.0 | 1 |
| MIT OR CC0-1.0 | 1 |
| **Total** | **469** |

## Items requiring explicit release review

| Package | Reported license | Review action |
| --- | --- | --- |
| `lightningcss`, `lightningcss-linux-x64-gnu` | MPL-2.0 | Confirm distribution obligations and preserve required notices/source availability for any modified MPL-covered files |
| `node-forge` | BSD-3-Clause OR GPL-2.0 | Confirm the BSD-3-Clause option is applicable to the exact distributed package and retain its notice |
| `caniuse-lite` | CC-BY-4.0 | Preserve attribution in the distributed notices where required |
| `big-integer`, `stream-buffers` | Unlicense | Verify package license text and distribution treatment |
| `@isaacs/nonrecursive-glob-match`, `graceful-fs`, `minimatch@11.0.8`, `sax` | BlueOak-1.0.0 | Review license terms and include required notices |
| `argparse` | Python-2.0 | Preserve the package's license notice |

## Limitations and remaining release gates

This is a dependency metadata and registry advisory audit, not a legal opinion or a complete binary/SBOM audit. The scanner does not prove that every shipped package, bundled asset, font, native binary, or generated artifact has the correct notice in the distribution. The exact license files for the items above and any bundled non-code assets must be inspected before a public release.

- [x] Generate and commit a frozen pnpm lockfile
- [x] Audit dependency advisories and remediate the two Moderate findings
- [x] Verify zero remaining registry advisories in CI
- [x] Inventory resolved dependency license identifiers
- [x] Archive full security and license reports as CI artifacts
- [ ] Manually inspect special-license package files and bundled asset notices
- [ ] Generate and review a release SBOM
