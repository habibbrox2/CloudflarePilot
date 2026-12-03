# Feature parity vs upstream `imtaqin/CFMobile`

Read-only comparison. `imtaqin/CFMobile` untouched. Upstream MIT preserved.

## Full upstream parity retained

- Entire upstream route set (`apps/mobile/app`, 96 screens + tabs + OAuth callback) — 0 missing.
- Entire upstream `services/` (25) — 0 missing.
- `components`,`contexts`,`hooks`,`widgets`,`modules`,`plugins`,`locales` (12),`__tests__`,`__mocks__`,`test-utils`.
- `apps/mobile` on Expo SDK 54 / RN 0.81 / expo-router 6; `@cloudflarepilot/domain`.

## Intentionally removed (rebrand / production safety)

- Google AdMob (`react-native-google-mobile-ads`), ads-consent, rewarded ads → ad-free.
- In-app billing (`react-native-iap`, `com.android.vending.BILLING`, `premium`, AI subscription) → unlocked stubs.
- Google Play in-app update (`sp-react-native-in-app-updates`, `play-update`) → no-op.
- `expo-video` tutorial screencasts → Cloudflare official docs links.
- Upstream hosted AI backend default, upstream OAuth defaults, support contact, upstream branding/identifiers/EAS/store/`android`/`ios`, upstream screenshots/icons.
- Upstream SDK-incompatible versions `expo-secure-store ^55`, `@types/jest ^30` → `~15.0.8`,`29.5.14`.
- `cf_ads_notice_seen` + ads-consent modal.

## Added in CloudflarePilot

- Rebrand `CloudflarePilot`, `online.broxlab.cloudflarepilot`, `cloudflarepilot`, `habibbrox2/CloudflarePilot`.
- Ad-free + no third-party services by default; AI/OAuth/analytics fail-closed.
- `@expo/metro-runtime ~6.1.2`, `expo-modules-core ~3.0.30`, `expo-doctor`.
- CycloneDX SBOM; licensing attribution; `docs/release/*`, `docs/licensing/*`, `docs/security/*`.
- Playwright + axe + responsive `apps/web` tests; `web-a11y` CI.
- `apps/web` `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `noscript`, favicon link.
- CI `native-build.yml`: manual approval-gated native Android/iOS; **Android signed release**; **auto tag + GitHub Release**; `native-build` environment. (PR #2, not merged/run.)
- `scripts/android-signing.mjs`, `docs/release/signing.md`.
- pnpm overrides clearing vulns; image-size documented exception; `.gitattributes` LF.

## Features not included (not upstream gaps)

- Real Cloudflare management in `apps/web` (landing only).
- Native quick-tile/widget implementation.
- iOS signed release.
- Final brand art; privacy/listing; real domain.
