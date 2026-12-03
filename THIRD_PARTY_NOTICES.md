# Third-party notices

## Current status

CloudflarePilot's `apps/mobile` app is derived from an MIT-licensed upstream
(see 'Upstream-derived code' below); everything else in the repository is
independently authored. Third-party *dependencies* are not vendored; they are
inventoried from the resolved lockfile and licensed per the generated SBOM. A
small number of upstream-licensed *assets* are shipped and recorded in
`apps/mobile/assets/README.md`.

Dependency licenses are inventoried from the resolved lockfile. Package
metadata alone is not sufficient legal verification; license files and any
bundled assets are also reviewed.

- Dependency audit: [docs/licensing/dependency-audit-2026-12-03.md](docs/licensing/dependency-audit-2026-12-03.md)
- Special-license review: [docs/licensing/license-review-2026-12-03.md](docs/licensing/license-review-2026-12-03.md)

## Special-license dependencies

The following resolved packages carry non-permissive, dual, attribution, or
public-domain terms. Each license text was read directly from the installed
package, not inferred from metadata.

| Package | Resolved | License | Obligation |
| --- | ---: | --- | --- |
| `lightningcss` | 1.33.0 | MPL-2.0 | Retain notice; provide source for modified MPL files only |
| `lightningcss-win32-x64-msvc` | 1.33.0 | MPL-2.0 | Same; prebuilt native addon, build-time only |
| `node-forge` | 1.4.4 | BSD-3-Clause OR GPL-2.0 | Elect BSD-3-Clause; retain copyright notice |
| `caniuse-lite` | 1.0.30001829 | CC-BY-4.0 | Attribution required only if the dataset is redistributed |
| `big-integer` | 1.6.52 | Unlicense | No conditions; public-domain dedication |
| `stream-buffers` | 2.2.0 | Unlicense | No conditions; no license file shipped (README only) |
| `graceful-fs` | 4.2.12 | BlueOak-1.0.0 | Retain license text if redistributed |
| `sax` | 1.6.1 | BlueOak-1.0.0 | Retain license text if redistributed |
| `minimatch` | 11.0.8 | BlueOak-1.0.0 | Retain license text if redistributed |
| `@isaacs/nonrecursive-glob-match` | 1.1.0 | BlueOak-1.0.0 | Retain license text if redistributed |
| `argparse` | 2.0.1 | Python-2.0 | Retain PSF license notice if redistributed |

All of the above enter the dependency graph through build tooling
(`vite`, `@babel/*`, `@expo/cli`, `@expo/metro-config`,
`@expo/code-signing-certificates`, `@expo/xcpretty`) and are not expected to be
present in the shipped application bundle. See the special-license review for
the dependency paths and the distribution reasoning.

## Upstream-derived code

`aapps/mobile` is derived from **`imtaqin/CFMobile`**, which is licensed under
the **MIT License, Copyright (c) 2026 imtaqin**. The complete upstream
permission notice is preserved in
[`aapps/mobile/licenses/CFMobile-MIT.txt`](aapps/mobile/licenses/CFMobile-MIT.txt)
and reproduced below.

- Upstream repository: `https://github.com/imtaqin/CFMobile`
- Upstream commit: `d5d677233e61f6ea161d8c8b086ec51f1a209452`
- Import date: 2026-12-03
- Imported paths (from upstream): `app/`, `components/`, `services/`, `contexts/`,
  `hooks/`, `modules/`, `plugins/`, `widgets/`, `locales/`, `__tests__/`,
  `__mocks__/`, `test-utils/`, `assets/`, `store/icon/illus.html`, plus upstream
  `app.json`/`package.json`/Jest/ESLint/TypeScript configuration that was then
  rewritten for CloudflarePilot.
- Explicitly **not** imported: upstream `android/`, `ios/`, `android/gradle*`,
  EAS project IDs, `.github/`, signing material, `docs/`, `store/`, F-Droid
  metadata, upstream branding, upstream app identifiers, upstream backend URLs,
  upstream analytics/ads/IAP identifiers, and upstream screencasts.
- Rebranding applied to the imported copy: product name `CloudflarePilot`, URL
  scheme `cloudflarepilot`, app id `online.broxlab.cloudflarepilot`, quick-tile
  module `online.broxlab.cloudflarepilot.quicktile.QuickTileModule`, repo
  `habibbrox2/CloudflarePilot`.
- Features removed from the imported copy: Google AdMob ads, in-app billing,
  Google Play in-app updates, rewarded ads, AI subscriptions, a hosted AI
  backend default, OAuth defaults, upstream support contacts, upstream store
  identity.

### Upstream MIT permission notice

```
MIT License

Copyright (c) 2026 imtaqin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Imported assets

Four onboarding illustrations (`aapps/mobile/assets/images/onboarding-*.png`,
rendered from `store/icon/illus.html`, unmodified source retained at
`aapps/mobile/assets/illustrations/illus-source.html`) are covered by the same
upstream MIT notice. They contain no upstream branding and no text. The
illustration source references **Plus Jakarta Sans** from Google Fonts at
render time; the font is not vendored and is not shipped. See
`aapps/mobile/assets/README.md` for per-file provenance.

## Upstream attribution requirements

If additional source code or assets are imported, the importing change must:

1. Keep the upstream copyright and MIT permission notice intact.
2. Record the upstream repository, commit, and imported paths in this file.
3. Replace upstream product identity, store identifiers, advertising IDs,
   analytics IDs, backend URLs, and signing configuration with CloudflarePilot
   equivalents.
4. Review every imported asset (icons, fonts, screenshots, illustrations)
   individually before distribution.

## Contribution requirements

- Preserve upstream copyright and license notices when incorporating code.
- Record package name, exact resolved version, license identifier, and notice
  obligations for shipped dependencies.
- Escalate missing, ambiguous, dual, copyleft, or non-code asset licenses for
  review before distribution.
- Do not copy app icons, fonts, screenshots, or other assets without verifying
  their individual licenses.
