# Contributing

## Principles

- Keep the upstream `imtaqin/CFMobile` repository untouched.
- Keep CloudflarePilot independently authored and independently branded.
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
