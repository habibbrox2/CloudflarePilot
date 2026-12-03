# Read-only audit — 2026-12-03

Performed **read-only**: no source edits during inspection. `git status` clean
before edits; upstream `imtaqin/CFMobile` at
`C:\Users\hrhab\AppData\Local\Temp\opencode\cfmobile-audit` (read-only clone)
untouched. `imtaqin/CFMobile` was **not modified**. Commands used only `git
status`, `git ls-files`, `git diff`, `grep`/`Select-String`, `node` reading
JSON, and `Get-ChildItem`. Historical context: this audit runs on `main` after
PR #1 merge + `feat/native-signed-release-2` (PR #2, not merged).

## Repository identity & boundaries

- `habibbrox2/CloudflarePilot`, branch `main` + feature branches; no force-push,
  no reset, no history rewrite, no deleted user data.
- `AGENTS.md`: strict TS; platform-neutral shared packages; storage adapters;
  runtime validation; **Cloudflare tokens never in AI prompts/telemetry/logs**;
  AI ops proposals + server-side permission + explicit approval; D1 read-only
  default; no regex-only SQL classification; offline conflict checks + fresh
  auth; tests for auth/validation/failure; **manual approval-gated release
  workflows**; no upstream identifiers/branding/backends; no secrets in repo.
- `CONTRIBUTING`, `SECURITY`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, MIT `LICENSE`.
- No secrets printed; `.gitignore` ignores `.env*`, keystores, `*.p12`, `*.p8`,
  `*.mobileprovision`, `*.provisionprofile`, generated `android/`,`ios/`.

## `apps/mobile` (Expo SDK 54, React Native 0.81, expo-router 6, `@cloudflarepilot/mobile`)

- **96 route screens** + `_layout` + `+html`; `(tabs)`, `zone/[id]/*`, `kv`,`d1`,`r2`,`lists`,`worker`,`worker-tail`,`durable-objects`,`tunnels`,`secrets-store`,`access-*`,`vectorize`,`ai-gateway`,`autorag`,`pages`,`logpush*`,`hyperdrive`,`address-maps`,`dns-firewall`,`spectrum`,`snippets`,`rules`,`cache`,`settings`,`history`,`billing`(screen reading Cloudflare billing, **not** in-app billing),`oauth/callback`,`account-members`,`accounts`,`api-tokens`,`audit-logs`,`devices`,`shortcuts`,`workflows`,`r2-*`,… (full upstream route set preserved).
- **25 services** in `apps/mobile/services`.
- Upstream `app/`,`components/`,`services/`,`contexts/`,`hooks/`,`widgets/`,`modules/`,`plugins/`,`locales/`,`__tests__`,`__mocks__`,`test-utils` imported; **0 upstream routes/services missing**; no upstream identifiers; **rebranded CloudflarePilot**; `online.broxlab.cloudflarepilot`; `cloudflarepilot` scheme; `CloudflarePilot` quick-tile `online.broxlab.cloudflarepilot.quicktile.QuickTileModule`.
- **Ad-free / no billing**: `premium`,`ad-reward`,`play-update`,`ad-banner`,`native-ad`,`rewarded-button`,`AiPaywall`,`update-banner` API-compatible no-op/unlocked stubs; ads-consent modal removed; no AdMob/IAP/in-app-update SDK; `com.android.vending.BILLING` not requested. `AiPaywall` is now a quota notice (not a purchase sheet).
- **No third-party services by default**: `expo.extra.aiBaseUrl` empty; `AiError('config')` + hidden AI; `OAUTH_CONFIGURED=false`; support empty; analytics no-op without endpoint + opt-out; no hosted backend; no EAS id. Tokens only to `api.cloudflare.com`; hardware-backed `expo-secure-store`.
- **i18n 12 locales**; `useTheme` light/dark; a11y roles/labels; offline/conflict handling; `@cloudflarepilot/domain`.
- **Security**: D1 read-only default; no regex-only SQL classification; AI proposals + approval; `docs/security/threat-model.md`.
- **Tests**: Jest **43/43, 291/291**; ESLint **0 errors**; `tsc` 0.

## `apps/web` (`@cloudflarepilot/web`, Vite + React)

- `main.tsx`,`style.css`,`index.html`,`public/_headers`,`public/robots.txt`,`public/sitemap.xml`,`public/manifest.webmanifest`,`noscript`. Dark accessible **landing shell only**. **No Cloudflare management functionality.** No third-party origins. `pnpm build:web` 0; Playwright+axe **18 passed**; `tsc` 0.

## `packages/domain`

- `@cloudflarepilot/domain`, strict TS, `tsc -p`, shared contracts.

## CI / release

- `.github/workflows/ci.yml`: `lockfile`,`validate`,`web-a11y`; typecheck; `expo install --check`; expo-doctor (not hard); Android bundle; `pnpm audit --audit-level=high`; license artifacts; **no auto production deploy**; lockfile bot. **green** run `47150781957`.
- `.github/workflows/native-build.yml`: manual+approval-gated native build; `native-build` env (PR #2); Android signed release; auto tag+GitHub Release (PR #2); not deployed.
- **CycloneDX 1.6 SBOM** 1248 components 100%; `docs/licensing/*`,`docs/sbom/*`.
- `docs/release/*`, `docs/release/signing.md`, `docs/release/native`…

## Upstream `imtaqin/CFMobile` comparison (read-only)

Upstream `expo-secure-store ^55.0.9`/`@types/jest ^30` incompatible w/ SDK54 → we pinned `~15.0.8`/`29.5.14`. Upstream has `expo-video`,`react-native-google-mobile-ads`,`react-native-iap`,`sp-react-native-in-app-updates` → **intentionally removed**. `@expo/metro-runtime ~6.1.2`,`expo-modules-core ~3.0.30`,`expo-doctor`,Playwright added. Upstream `apps/mobile` route+service set == ours. Upstream `android/`,`ios/`,`store/`,`.github/`,`eas`,AdMob/IAP/`expo-video`,screencasts,branding,backend **not** carried over. Upstream MIT preserved.

## Not implemented / known gaps (honest)

- `apps/web` has no real Cloudflare workspace (landing only).
- `modules/cf-quick-tile` + `react-native-android-widget` registered but **no native implementation**; not verified.
- **Native Android/iOS builds** not run here; `native-build.yml` added, **not executed**; Android **signed key** + **auto release** (PR #2) **not executed**; no keystore secret; no JDK; no Xcode.
- **iOS signed** not implemented; unsigned simulator.
- **Placeholder `CP` icon art**; real brand pending.
- Privacy policy, store listing, screenshots, content rating, signing, EAS, store accounts pending.
- `AiPaywall`,`RewardedButton`,`ad-*`,`play-update` no-op stubs kept for API compat (ad-free) though unused in UI.
- `ads_notice` + consent `styles` keys remain in locales/CSS unused (harmless).
- `expo-doctor` 16/17 (`expo-modules-core` direct, required); not hard gate.
- `image-size@1.2.1` 2 build-time highs ignored (metro v1 sync API); pnpm overrides otherwise clear audit.
- Node20 deprecation annotations in CI; non-blocking.
- `apps/web` `sitemap.xml` uses placeholder `cloudflarepilot.example` (no real domain).
