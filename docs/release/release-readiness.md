# Release readiness (M1 + production-readiness review)

Status as of 2026-12-05 on `main`. **No store submission or deployment has been
performed.** A signed production release (`v0.1.0`, APK + AAB) has been built and
published from `main` by the manual `release.yml`; it has **not** been installed
or launched on a device. This document is a handoff, not a claim of production
readiness.

## What is production-ready in source

- **Rebranded app**: `CloudflarePilot`, `online.broxlab.cloudflarepilot`, scheme
  `cloudflarepilot`, no upstream identifiers/backends/branding.
- **No ads, no billing, no premium tier.** Every feature is unlocked for
  everyone: `premium.ts` reports unlocked, `ad-reward.ts` reports every feature
  unlocked, and `PremiumGate` renders its children. No AdMob/IAP/Play Billing
  SDKs are dependencies; `com.android.vending.BILLING` is not requested.
- **Self-update without Play Core.** `play-update.ts` checks the latest GitHub
  release (signed APK + SHA-256 asset), downloads the APK to cache, and hands a
  content:// URI to Android's package installer via `expo-intent-launcher`
  (`REQUEST_INSTALL_PACKAGES`). Android shows its own confirmation and verifies
  the signer; nothing installs silently and Play Protect is never disabled.
  The UI explains the Play Protect prompt instead.
- **No third-party services by default**: OAuth client/redirect come from
  `EXPO_PUBLIC_OAUTH_*` and are empty unless configured (`OAUTH_CONFIGURED=false`,
  button hidden); AI runs against the signed-in user's own account through
  Workers AI on `api.cloudflare.com` and is hidden until a session has an
  account id; the optional hosted facade URL is empty unless configured;
  support email empty; analytics no-op without an endpoint; no EAS project id.
- **No secrets in repo**: `.gitignore` ignores `.env*`, keystores, `*.p8`,
  `*.p12`, `*.mobileprovision`, `*.provisionprofile`; SBOM output is leak-guarded.
- **Strict TypeScript** across the workspace; runtime validation for external
  data (`@cloudflarepilot/domain`, `packages/*`).
- **Security boundaries**: `docs/security/threat-model.md`, `SECURITY.md`,
  `AGENTS.md`. Cloudflare tokens never enter AI prompts/telemetry/logs; AI
  operations are proposals validated by `ai-action-policy.ts` + explicit
  approval, with Cloudflare token permissions as the enforcement boundary;
  D1 read-only default; no regex-only SQL classification.
- **Tests**: `apps/mobile` Jest **43 suites / 291 tests**, `apps/web` Playwright
  **18 tests**, `pnpm typecheck`, ESLint **0 errors**. Mobile tests cover
  authorization, validation, failure paths.
- **Licensing**: MIT + upstream attribution; special-license review; CycloneDX
  1.6 SBOM **1252 components, 100 % license coverage, schema-validated**.
  See `docs/licensing/`, `docs/sbom/`, `THIRD_PARTY_NOTICES.md`, `NOTICE`.
- **CI**: `.github/workflows/ci.yml` `validate` + `web-a11y`, no automatic
  production deployment; **all release workflows are manual only**
  (`workflow_dispatch`), never triggered by push/PR. The `production`
  environment scopes signing secrets and has no required reviewer.
  **Observed green on PR #1**: CI run 47150781957.

## Verification performed on this host (observed output)

| Check | Command | Result |
| --- | --- | --- |
| Lockfile-frozen install | `pnpm install --frozen-lockfile` / `--lockfile-only` | success |
| Typecheck | `pnpm typecheck`, `tsc --noEmit` | **0** |
| Mobile unit tests | `jest --ci` | **43 / 43 suites, 291 / 291 tests, exit 0** |
| Lint | `eslint .` | **0 errors**, 67 warnings (intentional lazy `require()`) |
| Web build | `pnpm build:web` | success |
| Web e2e + a11y + responsive | `playwright test` | **18 passed** |
| Web export (mobile app) | `expo export --platform web` | `EXIT=0` |
| Android JS bundle | `expo export --platform android` | `EXIT=0` (**not** a native build) |
| Expo config | `expo config --type public`, `--json --full` | `EXIT=0`; correct identifiers |
| Expo SDK check | `expo install --check` | `EXIT=0`, "Dependencies are up to date" |
| Expo Doctor | `pnpm exec expo-doctor` | `expo-doctor@1.18.25` devDependency; **16/17 checks pass**; only failure is expo-modules-core-direct-install (required by `modules/cf-quick-tile`). Not a hard CI gate. `expo-doctor` runs `node expo/bin/cli`; it requires `pnpm exec`, not `pnpm dlx`, in this pnpm layout |
| Vulnerability audit | `pnpm audit --audit-level=high` / `low` | **0 un-ignored advisories**; exit 0. `pnpm` reports `2 vulnerabilities found Severity: 2 high (2 ignored)` for `image-size@1.2.1` (GHSA-5p2g-fcmc-qvqq, GHSA-w3rx-r6r6-pgpr) which are explicitly ignored in `package.json` `pnpm.auditConfig.ignoreGhsas`. `image-size` is **build-time only** (metro@0.83.3 asset sizing, called synchronously on app-owned image assets, never on network input); patched `image-size@2.0.3` is async and incompatible with metro 0.83.3, and the Android bundle is verified to still export. Re-open when metro supports image-size v2. **No advisories** in shipped runtime packages |
| SBOM | `node scripts/generate-sbom.mjs` | 1252 components, 100 %; `cyclonedx validate` → **`BOM validated successfully.`** |
| Native Android build | `expo prebuild` + Gradle `assembleDebug` | **observed green** in GitHub Actions run [47423857720](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47423857720) (unsigned debug APK) |
| Signed production release | `release.yml`: `assembleRelease` + `bundleRelease`, injected production keystore | **observed green** in run [47429551910](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47429551910): APK+AAB signed, APK/AAB certificate SHA-256 match, tag `v0.1.0`, [GitHub Release](https://github.com/habibbrox2/CloudflarePilot/releases/tag/v0.1.0) with artifacts + `.sha256`. **Device install/launch smoke test not run** |
| iOS build | `expo run:ios` / Xcode | **NOT RUN — blocked**, Windows host |

## M1 checklist status

See [`m1-checklist.md`](m1-checklist.md). The Android `assembleDebug` build and
the signed `v0.1.0` release are **observed green**; the following must not be
reported as passed:

- **Android installation smoke test** — not run. Needs `adb` plus an emulator or
  device. Suggested command in a proper environment:
  `corepack pnpm --filter @cloudflarepilot/mobile exec expo run:android`.
- **Run iOS build validation** — blocked. Needs macOS + Xcode + CocoaPods;
  `corepack pnpm --filter @cloudflarepilot/mobile exec expo run:ios`.

## Known issues / blockers

1. **`@expo/metro-runtime` peer version** was mismatched; resolved by pinning
   `@expo/metro-runtime ~6.1.2` (satisfies `expo-router` 6.0.24 peer `^6.1.2`)
   and `@types/react-dom ~19.1.0`. Web export + Android bundle still `EXIT=0`.
   `expo-doctor@1.18.25` is a devDependency; run `pnpm exec expo-doctor`. **Observed: 16/17 checks pass; the one failure is "expo-modules-core should not be installed directly", which is required by `modules/cf-quick-tile`.** Not run as a hard CI gate; `expo install --check` is the hard SDK-compatibility gate.
2. **`expo-modules-core ~3.0.30`** added explicitly for `modules/cf-quick-tile`.
3. **Quick tile / home-screen widgets** are registered but **no native module is
   implemented** (`modules/cf-quick-tile` ships only `expo-module.config.json`
   + `index.ts`, `requireOptionalNativeModule`, no-op). Android widget providers
   `ZoneStatus`/`ZoneTraffic` are declared; their rendering is not validated.
   **Not release-ready.**
4. **Placeholder `CP` icon artwork** must be replaced with final brand art;
   see app-identifier/store-metadata doc.
5. **No published privacy policy**, no store listing copy, no screenshots, no
   content-rating answers, no store accounts, no EAS project. A user-owned
   signing key exists outside the repository; no key material is committed.
6. **`@cloudflarepilot/domain`** shared package exists; no server-side write
   enforcement yet for Cloudflare mutations from the mobile client beyond
   explicit user confirmation + Cloudflare token permissions. See threat model.
7. `pnpm-workspace.yaml` `pnpm.overrides` vs package.json `pnpm.overrides`:
   pnpm 11 warns `pnpm.overrides` in `package.json` is ignored. The global
   `minimatch 11.0.8` override must not reach `glob@9`; the scoped
   `"glob@9>minimatch": "8.0.6"` override is required for RN codegen module
   discovery (see `android-build-architecture.md`).
8. pnpm warns about **ignored build scripts** (`esbuild`, `msw`, `sharp`) and
   deprecated subdependencies; not a build failure. CI uses
   `pnpm install --ignore-scripts`.
9. **Upstream `imtaqin/CFMobile` docs/CI not imported**; upstream `modules`/
   `widgets` need review.

## Pre-release requirements (not done, user-owned)

- Replace placeholder brand art; publish privacy policy; write store listing
  copy; produce screenshots; complete content ratings + data-safety forms.
- Create store accounts, register `online.broxlab.cloudflarepilot`, create
  signing keys, set up EAS project id, and set `supportEmail`. For OAuth, deploy
  `services/oauth-redirect-worker` and set the GitHub repository variables
  `EXPO_PUBLIC_OAUTH_CLIENT_ID` + `EXPO_PUBLIC_OAUTH_REDIRECT_URI` (read by
  `ci.yml` and `release.yml`, then baked into `expo.extra` by `app.config.ts`);
  set `EXPO_PUBLIC_WORKERS_AI_MODEL` only for a non-default model. **No secrets
  in repo.** The optional hosted facade would additionally need
  `EXPO_PUBLIC_AI_BASE_URL` in the workflow env.
- Run native Android build + install smoke test; run iOS validation on macOS;
  run manual keyboard/screen-reader review; run `pnpm exec expo-doctor`.
- Implement quick-tile/widget native modules or hide those features.
- Manual review of `docs/licensing/license-review-2026-12-03.md` conclusions by
  counsel if shipping commercially.


## Native build validation workflow

`.github/workflows/native-build.yml` adds a **manual** native build check (no secrets, no store upload, no signing, no deploy):

- `workflow_dispatch` only; requires typing `build` in `confirm`.
- references GitHub Environment `native-build` (exists; no required reviewer).
- **Android** (`ubuntu-latest`, JDK 17 Temurin, Android SDK): `expo prebuild --platform android` + `./gradlew assembleDebug`, uploads `android-debug-apk`.
- **iOS** (`macos-15`, Xcode, CocoaPods): `expo prebuild --platform ios` + `pod install` + `xcodebuild ... CODE_SIGNING_ALLOWED=NO ... build`, verifies `CloudflarePilot.app`.
- produces **debug/unsigned** artifacts; **not** a production release.

**Observed green**: Android `assembleDebug` in run [47423857720](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47423857720). iOS has **not** run (no macOS runner execution yet); it is not a signed release.
## Rollback

No destructive actions have been taken. Nothing was force-pushed, reset, or
deleted. `migration/cfmobile-baseline` is a separate branch; `main` is untouched.
