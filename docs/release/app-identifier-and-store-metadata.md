# App identifiers and store metadata review

M1 requires reviewing app identifiers and store metadata before release. This
document records the current state, evidence, and open release blockers. **No
store submission is authorized or performed.**

## App identifiers

| Item | Value | Source |
| --- | --- | --- |
| Android `applicationId` | `online.broxlab.cloudflarepilot` | `apps/mobile/app.json` → `android.package`; verified in `expo config --type public` output |
| iOS `bundleIdentifier` | `online.broxlab.cloudflarepilot` | `apps/mobile/app.json` → `ios.bundleIdentifier`; verified in `expo config --type public` output |
| App scheme | `cloudflarepilot` | `apps/mobile/app.json` → `scheme`; OAuth redirect `cloudflarepilot://oauth/callback` in `services/oauth.ts` |
| OAuth redirect | App return `cloudflarepilot://oauth/callback` (`OAUTH_APP_RETURN`); HTTPS redirect/client id come from `EXPO_PUBLIC_OAUTH_*` via `app.config.ts`, empty by default (`OAUTH_CONFIGURED=false`) | `apps/mobile/services/oauth.ts`, `app.config.ts`, `services/oauth-redirect-worker/` |
| Quick-tile / widget module | `online.broxlab.cloudflarepilot.quicktile.QuickTileModule` | `apps/mobile/modules/cf-quick-tile`, `expo-module.config.json` |
| Android widgets | `ZoneStatus`, `ZoneTraffic` (names only) | `apps/mobile/app.json` → `react-native-android-widget` |
| Android `versionCode` | `5` | `apps/mobile/app.json` |
| `version` | `0.1.4` (mobile) | `apps/mobile/app.json` |
| Expo `slug` | `cloudflarepilot` | `apps/mobile/app.json` |
| Expo `name` | `CloudflarePilot` | `apps/mobile/app.json` |
| **EAS project ID** | **absent** | `app.json` has no `extra.eas.projectId`; no `eas.json`. Required for EAS Build, not for `expo export`. |
| `owner` | **absent** | `apps/mobile/app.json` |

### Explicitly not present

Verified by grep over tracked source, `app.json`, `apps/mobile/package.json`,
and `pnpm-lock.yaml`: no `id.imtaqin.*`, no `cfmobile` scheme/package, no
`cloudflare-mobile`, no AdMob app id / `ca-app-pub-*`, no
`com.android.vending.BILLING`, no `GOOGLE_SERVICES_*`, no
`apps.moengage.com`, no analytics IDs, no EAS project id, no
`com.facebook.react` app id, no `GOOGLE_PLAY` service keys.

### Branding

- Product name `CloudflarePilot`; package `cloudflarepilot`; scheme
  `cloudflarepilot`.
- No upstream app icons, splash art, screenshots, or store assets are shipped.
  See [`apps/mobile/assets/README.md`](../../apps/mobile/assets/README.md).
- **Current icon artwork is a generated `CP` placeholder** and must be replaced
  with final CloudflarePilot brand artwork before store submission. Required
  outputs: `icon.png`, `android-icon-foreground.png`, `android-icon-background.png`,
  `android-icon-monochrome.png`, `splash-icon.png`, `favicon.png`; all sizes and
  a full-bleed variant check must be re-verified.
- CloudflarePilot is **not affiliated with, endorsed by, or sponsored by
  Cloudflare, Inc.** `NOTICE`, login footer, about screen, and web footer state
  this. The string `Cloudflare` appears only to describe compatibility with
  Cloudflare services.
- Store listing copy must not claim an official Cloudflare product or use
  Cloudflare's trademarks in a way implying endorsement.

## Store metadata review

### Google Play (Android)

| Metadata | Current state | Release requirement |
| --- | --- | --- |
| `applicationId` | `online.broxlab.cloudflarepilot` | Must match Play Console package; **register once**; cannot be changed later |
| Play Console account / developer identity | **not created** | User-owned; required |
| App name | `CloudflarePilot` | ≤30 chars; ok |
| Short description / full description | **not written** | Required; must not imply Cloudflare affiliation or mention upstream apps |
| Category | **not chosen** | e.g. Tools / Productivity |
| Content rating questionnaire | **not completed** | Required; app reads/writes Cloudflare configuration, no user content sharing, no ads, no purchases |
| `com.android.vending.BILLING` | **not requested** (no billing) | Confirm absent from final manifest |
| Ads declared | **no** | Ad-free; confirm `android.permissions` in `app.json` contains no billing permission |
| Data safety form | **not completed** | App stores credentials locally in hardware-backed storage; sends data only to `api.cloudflare.com` (including Workers AI prompts, using the signed-in user's own token) and, if configured, the optional `expo.extra.aiBaseUrl` hosted facade. **No third-party analytics/ads.** `services/analytics.ts` `track()` is a no-op on web and when `expo.extra.aiBaseUrl` is empty; `apps/mobile/app.json` ships no `extra.aiBaseUrl`, so no analytics requests are made. Analytics can additionally be switched off in Settings. Re-verify in the final native manifest |
| Privacy policy URL | **not published** | Required; repo has `SECURITY.md`/`NOTICE` but no hosted privacy policy |
| Target API level / `versionCode` | `versionCode 1`; native target verified only at native build | Android native build is environment-blocked on this host; verify with `expo prebuild` + Gradle in CI |
| Signing keystore | **not created** | User-owned; required; never commit (`.gitignore` ignores `*.keystore`, `*.jks`) |
| Screenshots / feature graphic | **not produced** | Required |
| Permissions | `INTERNET`, `ACCESS_NETWORK_STATE`, `POST_NOTIFICATIONS`, `USE_BIOMETRIC`, `USE_FINGERPRINT`, `RECEIVE_BOOT_COMPLETED`, `SCHEDULE_EXACT_ALARM` (as declared by `app.json` + Expo plugins; exact list must be re-read from the generated native manifest) | Re-verify at native build; `app.json` `android.permissions` does not explicitly request billing |
| `expo-router` sitemap / intent filters | `cloudflarepilot://oauth/callback` app-link; no `autoVerify` https app-links | Re-verify at native build |

### Apple App Store (iOS)

| Metadata | Current state | Release requirement |
| --- | --- | --- |
| `bundleIdentifier` | `online.broxlab.cloudflarepilot` | Register in Apple Developer portal |
| Apple Developer account | **not created** | User-owned; required |
| **iOS build validation** | **blocked: Windows host, no macOS/Xcode, no simulator** | Cannot run `expo run:ios`, `xcodebuild`, or CocoaPods here. M1 iOS item must be reported blocked, not passed |
| App Store Connect record | **not created** | Required |
| `ITSAppUsesNonExemptEncryption` | **not set in `app.json`** | Required for App Store; app uses hardware-backed secure storage and TLS; no custom encryption. Must confirm at native build |
| App icon set / launch screen | generated `CP` placeholder | Replace with final brand art; verify 1024×1024 marketing icon |
| Screenshots, preview, metadata, keywords, privacy nutrition labels | **not produced** | Required |
| Signing certificates / provisioning profiles | **not created** | User-owned; `.gitignore` ignores `*.p12`, `*.p8`, `*.mobileprovision`, `*.provisionprofile` |
| Privacy policy URL | **not published** | Required |

## M1 item status

- **App-identifier review**: complete for the source-level values above; native
  manifest verification is pending native builds.
- **Store-metadata review**: complete at source level; listing copy, screenshots,
  privacy policy, content ratings, signing, and store accounts remain
  **pre-release requirements**.
- **Android native build + install smoke test**: **blocked** on this host (no
  JDK, Android SDK, `adb`, emulator, Android Studio, no device). Not passed.
- **iOS build validation**: **blocked** (Windows host; no macOS/Xcode). Not passed.

## Verification performed on this host

- `corepack pnpm exec expo config --type public` and `--json --full` succeeded;
  `android.package` and `ios.bundleIdentifier` both equal
  `online.broxlab.cloudflarepilot`; no EAS project id; plugin list printed.
- `corepack pnpm --filter @cloudflarepilot/mobile exec expo export --platform web` → `EXIT=0`.
- `corepack pnpm --filter @cloudflarepilot/mobile exec expo export --platform android` → `EXIT=0`
  (JS bundle only; **not** a native build, no APK/AAB produced).
- `corepack pnpm typecheck`, `tsc --noEmit`, ESLint `0 errors`, Jest `43 suites / 291 tests`.
