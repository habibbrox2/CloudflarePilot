# Agent instructions

## Repository boundaries

- This repository is `habibbrox2/CloudflarePilot`.
- Do not modify `imtaqin/CFMobile`.
- Do not copy from `imtaqin/CFMobile` unless a task explicitly authorizes a
  narrowly scoped, license-reviewed migration; retain upstream MIT notice.
  One such migration is recorded in `docs/licensing/upstream-cfmobile.md`
  (2026-12-03, `apps/mobile` only, `migration/cfmobile-baseline` branch); it
  does not authorize copying from `imtaqin/CFMobile` beyond that scope or from
  any other third-party repository.
- Do not change product branding or introduce upstream app identifiers,
  backend URLs, analytics IDs, ad IDs, or EAS project IDs.
- Preserve existing app features and UI/UX design; changes are additive. Do
  not remove, rewrite, or regress existing app code or workflows unless the
  task explicitly says so. Keep all upstream-provided features and design;
  new features layer on top.
- Treat secrets and user-provided credentials as sensitive. Never print them.

## Engineering rules

- TypeScript strict mode is mandatory.
- Keep domain logic platform-neutral in shared packages.
- Put platform-specific storage behind explicit adapters.
- Validate all external data at runtime; TypeScript types are not validation.
- Cloudflare tokens must never enter AI prompts, telemetry, or logs.
- AI-generated operations are proposals only. Enforce server-side permission
  checks and explicit approval for every write.
- Default D1 operations to read-only. Do not use regex-only SQL classification
  as a security boundary.
- Offline actions require conflict checks and fresh authorization before sync.
- Add tests for authorization, validation, and failure paths.

## Workflow

- Inspect before editing; preserve existing user work.
- Do not force-push, reset, or delete user data.
- Never claim tests or builds passed unless they were executed and results
  observed.
- Keep platform release workflows manual and approval-gated.
- Do not open a new worktree or branch for every feature or task; work on a
  single branch. If a worktree or branch is created anyway, then after
  committing and pushing it, open a PR and merge it into `main`, and then
  delete it (remove the local/remote branch and any worktree; do not leave
  merged branches or worktrees behind).

## Build and release workflows

- CI (`.github/workflows/ci.yml`) does source validation only; it must not
  build app binaries, tag, or publish.
- Debug app builds live in `.github/workflows/debug-build.yml`, manual via
  `workflow_dispatch`, unsigned.
- Native build validation lives in `.github/workflows/native-build.yml`,
  manual + approval-gated (`native-build` env), unsigned only, no
  production signing secrets, and never creates a tag/release.
- Production releases live ONLY in `.github/workflows/release.yml`, manual
  `workflow_dispatch`, gated behind `production` env required reviewer, no
  production signing secrets in PR CI, no duplicate tag/release; it builds
  signed APK + AAB, verifies signatures + SHA-256, creates one automatic
  git tag + one automatic GitHub Release (not on dry_run).
- Release workflows reference signing credentials only through GitHub Secrets
  (`secrets.*`); never log, echo, or commit them.
- Keep `native-build` (validation) and `release.yml` (production)
  responsibilities separate to avoid duplicate auto-tags.
- Reuse `scripts/android-signing.mjs`, `scripts/bump-version.mjs`,
  `scripts/verify-android-artifacts.mjs`, `docs/release/signing.md`; do not
  rewrite existing policy.
- Native Android build is currently a known blocker
  (`react-native-worklets@0.5.1`, `react-native-android-widget@0.22.1` on
  RN 0.81.5/Expo SDK 54 `newArchEnabled`); do NOT claim native build or
  production release success until `assembleDebug`/`assembleRelease` +
  smoke test are observed green. See `docs/release/android-build-architecture.md`.
