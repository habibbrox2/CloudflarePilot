# Signing

No keystore, certificate, or private key is stored in this repository, printed,
or committed. Signing keys are **user-owned** and are provided to CI as GitHub
**secrets** on the `native-build` environment. This document records the names
and how to set them; it contains no secret values.

## Android release keystore

**Create once, keep a secure offline backup, never commit:**

```sh
# JDK 17 keytool
keytool -genkeypair -v \
  -keystore cloudflarepilot-release.keystore \
  -alias cloudflarepilot \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass '<choose-strong-password>' \
  -keypass '<choose-strong-password>' \
  -dname "CN=CloudflarePilot, OU=Mobile, O=CloudflarePilot contributors, C=US"
```

`.gitignore` ignores `*.keystore` / `*.jks`. Store the `.keystore` file in a
secure secret manager; losing it means you cannot publish updates to an existing
Play listing under the same signature.

**Set GitHub secrets on the `native-build` environment** (`gh secret set` reads
from stdin/file; values are never echoed):

```sh
# base64-encode WITHOUT wrapping; `base64 -w0` on Linux, `base64` on macOS.
B64=$(base64 -w0 cloudflarepilot-release.keystore 2>/dev/null || base64 cloudflarepilot-release.keystore)
printf %s "$B64" | gh secret set ANDROID_KEYSTORE_BASE64 --env native-build
printf %s '<store password>' | gh secret set ANDROID_KEYSTORE_PASSWORD --env native-build
printf %s 'cloudflarepilot'    | gh secret set ANDROID_KEY_ALIAS          --env native-build
printf %s '<key password>'     | gh secret set ANDROID_KEY_PASSWORD       --env native-build
```

Secret names (all required; workflow **fails closed** if any is missing):

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

### What the workflow does

`.github/workflows/native-build.yml` Android job:

1. `expo prebuild --platform android`
2. checks all four secrets are present (no echo)
3. restores keystore to `${RUNNER_TEMP}` (outside repo, `chmod 600`)
4. writes `apps/mobile/android/clfl-signing.properties` in CI (`chmod 600`, not committed; `.gitignore` also ignores it)
5. `scripts/android-signing.mjs` patches generated `android/app/build.gradle` adding `signingConfigs.clflReleaseSigning` + `release { signingConfig ... }`
6. `./gradlew assembleRelease`
7. uploads `android-release-apk`

No secret is printed; `git` does not receive secrets; the keystore never enters
the repository.

## iOS

The iOS job currently builds **unsigned for simulator** (`CODE_SIGNING_ALLOWED=NO`).
For a signed device/archive build you need an Apple Developer account, a
distribution certificate, a provisioning profile, and (for App Store) an API key
or `CODE_SIGN_IDENTITY`. Provide them as secrets on `native-build` and switch
the `xcodebuild` step to `-sdk iphoneos` + `-destination generic/platform=iOS`
without `CODE_SIGNING_ALLOWED=NO`, plus `xcodebuild archive`. `*.p12`,
`*.p8`, `*.mobileprovision`, `*.provisionprofile` are git-ignored; **nothing
signing-related is committed.** iOS signed builds are **not** implemented or
verified in this environment.

## Release

The `release` job in `native-build.yml` runs **after** a successful
approval-gated native build, creates tag `v<version>-<short-sha>` and a GitHub
Release attaching native artifacts. It is still `workflow_dispatch`, still
`native-build`-environment approval-gated, **not** a production deployment, and
**does not publish to any package registry or app store**. No secret values are
written to the release notes.
