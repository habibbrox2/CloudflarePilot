# Upstream: `imtaqin/CFMobile`

Recorded authorization and license review for the CFMobile-derived code in
`apps/mobile`. This satisfies the `AGENTS.md` rule that copying from
`imtaqin/CFMobile` requires explicit, narrowly scoped, license-reviewed
migration authorization.

## Authorization

| Field | Value |
| --- | --- |
| Authorized by | Repository owner, `habibbrox2`, task `PRODUCTION READY RELEASE VERSION`, instruction "copy from imtaqin/CFMobile" and "all permissions" |
| Date | 2026-12-03 |
| Scope | Narrowly scoped one-time migration of `apps/mobile` **only**, plus retaining the upstream MIT notice. No modification of `imtaqin/CFMobile`. No copying from any other `imtaqin` or third-party repository. No reuse of upstream branding, identifiers, backends, or credentials. |
| Work branch | `migration/cfmobile-baseline` (never `main`, no history rewriting, no force push) |

`AGENTS.md` repository boundary is otherwise unchanged. Nothing at runtime may
reintroduce upstream app identifiers, backend URLs, analytics IDs, ad IDs, EAS
project IDs, or product branding.

## License review

- Upstream `LICENSE`: **MIT**, `Copyright (c) 2026 imtaqin`, full text preserved
  at `apps/mobile/licenses/CFMobile-MIT.txt` and reproduced in
  `THIRD_PARTY_NOTICES.md`.
- Upstream commit: `d5d677233e61f6ea161d8c8b086ec51f1a209452`.
- Upstream attribution line: `Copyright (c) 2026 imtaqin`.
- Cloudflare trademark: CloudflarePilot is not affiliated with, endorsed by, or
  sponsored by Cloudflare, Inc. See `NOTICE`.
- No upstream file was edited in place; the imported copy is rebranded in this
  repository and upstream is left untouched.
- Special-license dependency review of the resulting dependency graph:
  [`docs/licensing/license-review-2026-12-03.md`](license-review-2026-12-03.md).
- SBOM generated from the resolved graph after import:
  [`docs/sbom/`](../sbom/README.md).

## What was imported

Source trees: `app/`, `components/`, `services/`, `contexts/`, `hooks/`,
`modules/`, `plugins/`, `widgets/`, `locales/`, `__tests__/`, `__mocks__/`,
`test-utils/`, `assets/`, `store/icon/illus.html`, and upstream Jest / ESLint /
TypeScript / Expo configuration which was then rewritten.

Assets retained: four generated UI illustrations `onboarding-1.png` …
`onboarding-4.png` plus their unmodified source `illus.html` (no upstream
branding, no text). See [`apps/mobile/assets/README.md`](../../apps/mobile/assets/README.md).

## What was not imported

- Upstream generated `android/`, `ios/`, `android/gradle*`, signing material,
  keystores, `.env*`, `eas.json`, EAS project IDs.
- Upstream `.github/` workflows, F-Droid metadata, `store/` listings, `docs/`.
- Upstream product identity: name `CloudFlare Mobile`, slug `cloudflare-mobile`,
  scheme `cfmobile`, package `id.imtaqin.cfmobile`, upstream icons, splash art,
  screenshots, store icons.
- Upstream advertising / IAP / in-app-update integrations (Google AdMob,
  `com.android.vending.BILLING`, rewarded ads, `play-update`, `premium`
  purchases, AI subscription), now no-op stubs.
- Upstream screencasts `assets/video/*.mp4`.
- Upstream hosted AI backend default, OAuth client defaults, support contacts.

## Non-authorization

This record does not authorize copying from `imtaqin/CFMobile` beyond the above
scope, copying from `imtaqin/CFMobile`'s upstream dependencies, or importing
assets from Cloudflare-owned products. Upstream `store/raw/*` screenshots,
`docs/readme/icon.png`, `store/icon.png`, and `store/feature.html` were reviewed
and **not** imported.
