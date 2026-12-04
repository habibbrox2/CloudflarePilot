# Android Build Architecture

Status: **scaffolding + native debug build verified green**; signed release
build not yet verified; install/launch smoke test not run (see evidence and
remaining gates below).

## Targets

- **APK** (direct install) + **AAB** (Google Play), same version + signing identity.
- Free-first, no mandatory paid build service (Expo EAS optional, not required).
- Local (Windows/Linux/macOS) + Cloud (GitHub Actions) use **same source, lockfile,
  Gradle config, signing policy**.

## Stack

Expo SDK 54 + React Native 0.81.5 + pnpm 10.28.2 monorepo + Expo Prebuild +
Gradle + Temurin **JDK 17** + Android SDK. Node.js 22.13+.
See `scripts/android-signing.mjs`, `scripts/bump-version.mjs`,
`scripts/verify-android-artifacts.mjs`, `signing.md`.

## Local build

```bash
corepack pnpm install --frozen-lockfile
cd apps/mobile
pnpm exec expo prebuild --platform android
cd android
./gradlew assembleDebug        # app-debug.apk (unsigned)
./gradlew assembleRelease      # app-release.apk (signed w/ injected config)
./gradlew bundleRelease         # app-release.aab (signed)
# Windows: .\gradlew.bat ...
```

Outputs: `apps/mobile/android/app/build/outputs/{apk/debug,apk/release,bundle/release}/`.

## GitHub Actions (cloud, manual only)

| Workflow | Trigger | Env | Output | Tags/Release? |
|---|---|---|---|---|
| `ci.yml` | push/PR + manual | – | source validation | no |
| `debug-build.yml` | `workflow_dispatch` | – | unsigned `app-debug.apk` | no |
| `native-build.yml` | `workflow_dispatch` (+`confirm=build`,`native-build`) | `native-build` | unsigned native validation (APK + iOS sim) | **no** |
| `release.yml` | `workflow_dispatch` (manual only) | `production` | **signed APK + AAB + SHA-256** | **one auto tag + one auto GitHub Release** |

The `production` environment scopes the signing secrets. It has **no required
reviewer**; dispatching the manual workflow is the release authorization.

## Signing

User-owned keystore; **never commit** `.jks/.keystore/.p12`, passwords, `clfl-signing.properties`,
or base64. GitHub **Environment Secrets** on `production`:

`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
Temporary keystore in `$RUNNER_TEMP`, `chmod 600`, removed after build. `secrets.*` only; nothing printed.
**No production signing secrets in PR CI.** Keep encrypted offline keystore backup; Play App Signing considered.
`native-build` (validation) uses **no** signing secrets. See `signing.md` + `docs/release/signing.md`.

## Verification

`scripts/verify-android-artifacts.mjs` (existence/non-empty, rejects the
Android debug certificate, verifies the APK with `apksigner` and the AAB with
`keytool`, and requires matching APK/AAB signing certificates when digests are
available); `sha256sum` `.sha256`. Plus typecheck/ESLint/Jest/Expo-compat +
`expo export`; native `assembleDebug/assembleRelease/bundleRelease`; ADB
install/launch smoke test; functional checks; **explicit manual dispatch**.

## Release (only `release.yml`)

SemVer `MAJOR.MINOR.PATCH`; `versionCode` increments per release; tag `vX.Y.Z`;
`dry_run`; `version`; APK+AAB same version+identity; no duplicate tag/release;
no Play auto-upload; `native-build` does **not** tag/release. **No production
release until native build + smoke test observed green.**
## Resolved: TurboModule codegen found no modules

Earlier failures (`NativeWorkletsModuleSpec`, `NativeSvgViewModuleSpec`,
`NativeAndroidWidgetSpec`, `NativeAppModuleSpec` missing) came from the global
`minimatch@11.0.8` override being forced into `glob@9.3.5`, which
`@react-native/codegen` uses to expand `jsSrcsDir`. `glob` 9 requires
`minimatch ^8.0.2`; with minimatch 11 it matched nothing, printed
`No modules to process`, and generated no `Native*Spec.java`.

Fix: scope `"glob@9>minimatch": "8.0.6"` (fixes the high-severity minimatch
advisories; `pnpm audit --audit-level=high` exits 0) and remove the unnecessary
`react-native-worklets@0.5.1` `codegenConfig.name` patch. `@react-native/codegen`
stays on `glob@9.3.5`.

## Resolved: release JS bundle could not find `babel-preset-expo`

First signed release attempt ([release run 47427328255](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47427328255),
`f352db5`) failed at `:app:createBundleReleaseJsAndAssets` with
`Cannot find module 'babel-preset-expo'`. Debug builds never bundle JS and
`expo export` resolves the preset through Expo CLI, so CI stayed green.

With pnpm's isolated `node_modules`, the app may only resolve what it declares.
`apps/mobile/babel.config.js` uses `babel-preset-expo`, so it is now an explicit
`devDependency` of `@cloudflarepilot/mobile` (`~54.0.12`, the same range `expo`
itself depends on). The Gradle build step also sets `NODE_ENV=production`
(Expo CLI requires it for the release bundle); the install step does not.

Observed locally: `expo export --platform android` with `NODE_ENV=production`
passes and `expo install --check` reports "Dependencies are up to date".

## Observed evidence

- `native-build.yml` run [47423857720](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47423857720)
  (`fc6bb87`): `Gradle assembleDebug` **passed**; unsigned debug APK uploaded
  (`android-debug-apk`; 4 ABIs; `libworklets.so`/`libreanimated.so`/`libappmodules.so`).
- Earlier green run [47420882947](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47420882947):
  `assembleDebug` 17m33s; 189,635,291-byte APK containing `AndroidManifest.xml`
  and `classes.dex`.
- A `release.yml` run on main before the codegen fix failed at
  `react-native-svg` missing `NativeSvgRenderableModuleSpec`; that is the same
  root cause, fixed by the scoped minimatch.

## Remaining gates

- Signed `assembleRelease` + `bundleRelease`, signature/identity verification,
  and SHA-256: not yet observed green.
- `adb install` / launch smoke test and functional checks: not run (no Android
  SDK/device on the build host).
- iOS build: blocked on macOS/Xcode.

