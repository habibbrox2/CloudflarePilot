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

- Debug app builds live in a dedicated workflow,
  `.github/workflows/debug-build.yml`, run manually via `workflow_dispatch`
  only. CI must not build app binaries automatically.
- Production release builds (signed binary + automatic tag + automatic
  GitHub Release) live in a dedicated workflow, run manually via
  `workflow_dispatch` only, gated behind a protected environment that
  requires explicit reviewer approval. Two manual release workflows exist:
  `.github/workflows/release.yml` (`production`) and
  `.github/workflows/native-build.yml` (`native-build`); pick one release
  path per repo to avoid duplicate auto-tags.
- Release workflows must reference signing credentials only through GitHub
  Secrets (`secrets.*`); never log, echo, or commit them.
- Automatic tagging and release creation happen only from the manual release
  workflow after approval, never from push/PR CI.
