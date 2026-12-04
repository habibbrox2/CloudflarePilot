# Android release security verification

The manual production release workflow runs security checks against the frozen dependency graph and final Android release artifacts before creating a tag or GitHub Release.

## Required gates

1. **Dependency vulnerability audit** — `pnpm audit --audit-level=high` runs against the frozen workspace lockfile. Existing documented exceptions in `package.json` remain explicit; do not add ignores without a reviewed rationale.
2. **APK/AAB signing verification** — `scripts/verify-android-artifacts.mjs` requires non-empty APK/AAB files, rejects Android debug signing, checks APK/AAB signer fingerprints, and verifies signatures with Android/JDK tooling.
3. **Manifest permission audit** — `scripts/audit-android-manifest.mjs` inspects the final APK with Android SDK `apkanalyzer`, confirms application ID `online.broxlab.cloudflarepilot`, and fails on its sensitive-permission denylist. New sensitive permissions require explicit security review and a documented policy update.
4. **SHA-256 and artifact integrity** — the workflow writes SHA-256 sidecars for APK/AAB and immediately verifies both with `sha256sum --check`. Release uploads include the artifacts and checksum sidecars.

## Security boundaries

- Release remains manual-only (`workflow_dispatch`) and uses the existing `production` environment.
- Signing secrets remain GitHub Environment secrets; the keystore is materialized under `RUNNER_TEMP` and removed after the build.
- No signing key, password, or base64 keystore is written to the repository or workflow artifacts.
- These checks do not submit to Google Play. Play Console Internal Testing remains a separate, explicitly authorized store operation.

## Local manifest audit

After generating a release APK, run:

```sh
node scripts/audit-android-manifest.mjs apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

Android SDK command-line tools (`apkanalyzer`) must be available on `PATH` or under `ANDROID_HOME/cmdline-tools/latest/bin`.
