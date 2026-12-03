# Special-license review — 2026-12-03

## Purpose and scope

This review closes the M1 checklist item "Manually inspect special-license
package files and bundled asset notices". It inspects the actual license text
shipped inside every package that the lockfile-aware inventory flagged as
non-permissive, ambiguous, dual-licensed, or attribution-bearing.

- Repository: `habibbrox2/CloudflarePilot`
- Lockfile: `pnpm-lock.yaml` (format v9), installed with pnpm 10.28.2
- Method: `pnpm list`/`pnpm why` for dependency paths, then direct reads of the
  resolved `LICENSE`/`LICENSE.md`/`COPYING` files under `node_modules/.pnpm`
- This is an engineering license inventory, not a legal opinion.

Reproduce the inventory with:

```sh
pnpm dlx pnpm@11.28.0 licenses list --json --recursive
```

## Result summary

| Package | Resolved version | Actual license file | Verified identifier |
| --- | ---: | --- | --- |
| `lightningcss` | 1.33.0 | `LICENSE` (15,648 bytes) | MPL-2.0 |
| `lightningcss-win32-x64-msvc` | 1.33.0 | `LICENSE` (15,648 bytes) | MPL-2.0 |
| `node-forge` | 1.4.4 | `LICENSE` (17,972 bytes) | BSD-3-Clause **or** GPL-2.0 |
| `caniuse-lite` | 1.0.30001829 | `LICENSE` (18,651 bytes) | CC-BY-4.0 |
| `big-integer` | 1.6.52 | `LICENSE` (1,234 bytes) | Unlicense |
| `stream-buffers` | 2.2.0 | **none shipped** | Unlicense (metadata + README only) |
| `graceful-fs` | 4.2.12 | `LICENSE.md` (1,552 bytes) | BlueOak-1.0.0 |
| `sax` | 1.6.1 | `LICENSE.md` (1,552 bytes) | BlueOak-1.0.0 |
| `minimatch` | 11.0.8 | `LICENSE.md` (1,550 bytes) | BlueOak-1.0.0 |
| `@isaacs/nonrecursive-glob-match` | 1.1.0 | `LICENSE.md` | BlueOak-1.0.0 |
| `argparse` | 2.0.1 | `LICENSE` (12,775 bytes) | Python-2.0 (PSF) |

No package reported `UNKNOWN`, `UNLICENSED`, or `NOASSERTION`.

## Package-by-package findings

### MPL-2.0 — `lightningcss`, `lightningcss-win32-x64-msvc`

The shipped `LICENSE` is the verbatim Mozilla Public License 2.0 text. The
Windows package also ships a prebuilt native addon
(`lightningcss.win32-x64-msvc.node`, 9,484,800 bytes) and the identical MPL-2.0
text.

Dependency path: `@cloudflarepilot/web → vite@7.3.8 (peer) → lightningcss` and
`@cloudflarepilot/mobile → expo → @expo/cli → @expo/metro-config → lightningcss`.

Decision: file-level copyleft only. The project does not modify lightningcss
sources, so MPL-2.0 §3.2 source-availability applies only if the binaries are
redistributed. They are build-time tooling and are not part of the shipped
JavaScript bundle or store artifact, so no source-offer is required for the
current distribution. If a future release vendors or patches lightningcss, the
MPL-2.0 notice and source-availability obligation must be re-evaluated.

### Dual BSD-3-Clause / GPL-2.0 — `node-forge`

The `LICENSE` states verbatim: "You may use the Forge project under the terms
of either the BSD License or the GNU General Public License (GPL) Version 2",
and recommends the BSD option: "The BSD License is recommended for most
projects." The file then contains the full 3-clause BSD text followed by the
GPL-2.0 text.

Dependency path: `@cloudflarepilot/mobile → expo → @expo/cli →
@expo/code-signing-certificates → node-forge` (build-time code signing helper).

Decision: elect **BSD-3-Clause**. This removes any GPL-2.0 reciprocity question
and matches the package's own recommendation. Retain the copyright notice when
redistributing.

### CC-BY-4.0 — `caniuse-lite`

The `LICENSE` is the full "Attribution 4.0 International" text.

Dependency path: `@cloudflarepilot/web → @vitejs/plugin-react → @babel/core →
@babel/helper-compilation-targets → caniuse-lite` (build-time browser data).

Decision: CC-BY-4.0 permits commercial use with attribution, but it is not a
software license. Because the data is consumed at build time and is not
redistributed as a standalone dataset in the application artifacts, no
attribution page is required today. If a release ever bundles the dataset, the
attribution "caniuse-lite, CC-BY-4.0" must appear in the distributed notices.

### Unlicense — `big-integer`, `stream-buffers`

`big-integer` ships the verbatim Unlicense text (public-domain dedication).

`stream-buffers@2.2.0` ships **no license file**. Its `package.json` declares
`"license": "Unlicense"` and its `README.md` states "node-stream-buffer is free
and unencumbered public domain software. For more information, see the
accompanying UNLICENSE file." The referenced file is missing from the published
tarball.

Decision: treat as Unlicense/public domain based on two independent statements
in the published package, and record the missing-file gap. Risk is low, but this
is metadata-and-README evidence rather than a shipped license text; re-check on
the next upstream release. Both packages arrive through Expo/Metro tooling.

### BlueOak-1.0.0 — `graceful-fs`, `sax`, `minimatch`, `@isaacs/nonrecursive-glob-match`

All four ship the verbatim Blue Oak Model License 1.0.0 text. Blue Oak is a
permissive, MIT-style license that grants broad rights and requires only that
the license text be retained.

Decision: include the Blue Oak notice in third-party notices when redistributing
packages that contain them; no source-disclosure or copyleft obligation.

### Python-2.0 — `argparse`

The shipped `LICENSE` is the Python Software Foundation license history and
terms. `argparse` is a JavaScript port of Python's `argparse` and inherits the
PSF license.

Dependency path: `@cloudflarepilot/mobile → expo → @expo/cli → @expo/xcpretty →
argparse` (iOS build log formatting; build-time only).

Decision: retain the PSF license notice if the package is redistributed.

## Bundled non-code assets

The repository tracks no binary or media assets. A tracked-file scan for
`png|jpg|jpeg|gif|svg|webp|ico|ttf|otf|woff|woff2|mp3|mp4|wav` returns nothing.

The web shell references the `Inter` family by name in
`apps/web/src/style.css`, but no Inter font file is bundled; rendering falls
back to system UI fonts. No font license obligation is created. There are also
no icon packs, illustrations, or sample data sets under version control.

## Distribution classification

`pnpm why` shows that every package above enters through build tooling
(`vite`, `@babel/*`, `@expo/cli`, `@expo/metro-config`,
`@expo/code-signing-certificates`, `@expo/xcpretty`) rather than through
application source imports. They are therefore not expected to be present in
the shipped JavaScript bundle, though `expo` is listed as a runtime dependency
of the mobile app.

Consequence: today's artifacts trigger no MPL-2.0 source-offer, no CC-BY-4.0
attribution page, and no GPL reciprocity. The obligation to retain notices
applies if any of these packages are ever vendored, patched, or shipped
directly.

## Remaining gaps

- `stream-buffers` ships no license file (metadata + README evidence only).
- `lightningcss` obligations must be re-checked if the project ever patches or
  vendors it, or ships its native binaries in a distributable artifact.
- This review covers the dependency graph only. Imported upstream source, app
  icons, screenshots, and store listing assets are covered separately.
- A legal review is still required before a public store release; this document
  records engineering findings, not legal clearance.
