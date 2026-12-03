# Contributing

## Principles

- Keep the upstream `imtaqin/CFMobile` repository untouched.
- Keep CloudflarePilot independently branded. `apps/mobile` is derived from
  MIT-licensed `imtaqin/CFMobile`; retain upstream copyright and permission
  notices (see `THIRD_PARTY_NOTICES.md`, `NOTICE`,
  `docs/licensing/upstream-cfmobile.md`) and never reintroduce upstream
  identifiers, branding, backends, or third-party services.
- Use small, reviewable changes and add tests with behavior changes.
- Never commit credentials, production identifiers, or personal data.
- Preserve security boundaries documented in `SECURITY.md`.

## Local setup

1. Install Node.js 22.13 or newer and pnpm 10.
2. Run `pnpm install` from the repository root.
3. Use `pnpm dev:mobile` or `pnpm dev:web` for the relevant app.
4. Run `pnpm typecheck` and `pnpm lint` before proposing changes.

## Pull requests

Describe scope, threat-model impact, test evidence, platform coverage, and
license implications. Do not claim a platform is validated unless its build
and relevant tests have actually run.
