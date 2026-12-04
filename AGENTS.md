# CloudflarePilot agent guide

CloudflarePilot is an independent Cloudflare management app (Android, iOS, Web).
It is not affiliated with Cloudflare, Inc. This file is the working contract for
code changes in this repository.

## Workspace

pnpm workspace (`pnpm@10.28.2`, Node `>=22.13`). Package names use the
`@cloudflarepilot/*` scope.

| Path | Role |
| --- | --- |
| `apps/mobile` | Expo SDK 54 / React Native app (`@cloudflarepilot/mobile`). expo-router screens, services, Jest tests. |
| `apps/web` | Vite + React browser shell (`@cloudflarepilot/web`). Landing shell today; Playwright smoke, a11y, and responsive tests. |
| `packages/domain` | Platform-neutral contracts (`Result`, branded IDs, `OperationProposal`, `ApprovalDecision`). |
| `packages/*`, `services/*` | Shared domain, API, security, and the Worker facade. Add them behind these boundaries; do not put platform code in shared packages. |
| `docs/` | Architecture, threat model, licensing, release evidence. Update the doc that a behavior change invalidates. |

Product identity stays CloudflarePilot: package `online.broxlab.cloudflarepilot`,
scheme `cloudflarepilot`. Do not reintroduce upstream names, package ids,
schemes, backend URLs, analytics IDs, ad IDs, EAS project IDs, or branding from
`imtaqin/CFMobile` or any other third-party app.

## Commands

Run from the repository root unless noted.

```sh
pnpm install
pnpm dev:web
pnpm dev:mobile
pnpm typecheck
pnpm build:web
pnpm --filter @cloudflarepilot/mobile test
pnpm --filter @cloudflarepilot/mobile lint
pnpm --filter @cloudflarepilot/web test
```

Commit `pnpm-lock.yaml` with dependency changes. Do not hand-edit the lockfile.
`pnpm audit` ignores in `package.json` are documented exceptions; do not add one
without a written rationale.

## Code boundaries

- TypeScript is strict (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Do not weaken `tsconfig` to make a change compile.
- Shared packages stay platform-neutral. Secure storage, SQL, files, and editors go through platform adapters in `apps/mobile` or `apps/web`.
- Validate data that crosses a trust boundary at runtime. Do not trust Cloudflare JSON, AI output, or offline cache contents as typed objects.
- Prefer the `Result` type in `@cloudflarepilot/domain` for expected failures. Do not swallow errors.
- Keep changes small. Add or update tests with behavior changes, including authorization, validation, and failure paths.
- `apps/mobile` ads, in-app purchases, and in-app updates are intentional no-op stubs. Do not restore AdMob, IAP, Play Billing, or rewarded-ad SDKs.
- AI, OAuth, analytics, and support endpoints stay unset unless a task explicitly configures them. Missing config fails closed.

## Security invariants

These match `SECURITY.md` and `docs/security/threat-model.md`. Do not relax them in app code, prompts, logs, or tests that print real values.

1. Cloudflare API tokens and the Global API Key never go into AI prompts, analytics, crash reports, source maps, or logs. Mobile credentials use `expo-secure-store`. Web credentials are not stored in `localStorage` or `sessionStorage`.
2. Call Cloudflare with least-privilege API tokens. Default auth is not the Global API Key. Tokens go only to `api.cloudflare.com` unless a reviewed facade is the caller.
3. AI output is a proposal, not authority. The model does not call Cloudflare. A deterministic policy check plus an explicit, operation-specific user approval is required before any write.
4. Re-fetch resource state immediately before applying a mutation. Destructive or irreversible actions need a separate confirmation.
5. D1 is read-only by default. SQL writes need a real parser or policy classification plus explicit approval. A regular expression is not sufficient classification.
6. Offline mutations are pending proposals. On reconnect, re-check auth and resource versions. Never auto-replay a destructive operation.
7. Audit metadata is redacted and allowlisted. Do not log secrets or full request bodies.
8. Do not commit `.env*`, keystores, `*.p12`, `*.p8`, `*.mobileprovision`, `*.provisionprofile`, or generated `android/` and `ios/` trees.

## Upstream and licensing

`apps/mobile` was a one-time, license-reviewed import from `imtaqin/CFMobile`.
That authorization is closed. Do not copy more files from that repo, from its
dependencies, or from Cloudflare-owned product assets. Leave the upstream
repository unmodified.

Keep the MIT notice and `Copyright (c) 2026 imtaqin` in `THIRD_PARTY_NOTICES.md`
and `apps/mobile/licenses/CFMobile-MIT.txt`. New third-party code needs a
license review before it lands. Do not present this project as a Cloudflare
product.

## Verification and release

- Say a check passed only after you have seen it pass. Android JS export is not a native Android build. Web Playwright is not mobile QA.
- Native Android and iOS builds are environment-gated. Do not mark them done on a host without JDK/Android SDK or macOS/Xcode.
- CI (`.github/workflows/ci.yml`) does not deploy. Native build and release workflows are manual (`workflow_dispatch`) and never run from push/PR CI. The `production` environment scopes signing secrets and has no required reviewer; dispatching `release.yml` is the release authorization. Do not add an automatic production deploy, tag, or store submission.
- Do not force-push, rewrite history, or reset the repository unless the user explicitly asks.

## When editing

- Read `CONTRIBUTING.md` before a pull request. Call out threat-model impact, tests actually run, platforms covered, and license impact.
- If a change touches credentials, AI actions, D1, offline sync, or approval flow, update `docs/security/threat-model.md` or say why it does not change the model.
- Do not claim production readiness. M1 shells, API integration, the AI backend, and offline sync are not release-complete until their own tests and native builds have run.
