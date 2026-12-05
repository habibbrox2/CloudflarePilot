# CloudflarePilot

CloudflarePilot is an independent, cross-platform Cloudflare management application for Android, iOS, and Web.

> CloudflarePilot is an independent project and is not affiliated with, endorsed by, or sponsored by Cloudflare, Inc.

## Product scope

- AI CloudOps Assistant with explicit approval for privileged changes
- Advanced DNS toolkit
- Cloud monitoring
- Cloudflare Workers and D1 editor
- Offline-first read/cache experience with conflict-aware sync
- Bengali (বাংলা) and English localization

## Repository structure

This repository uses a workspace-based modular monolith:

- `apps/mobile` — Expo application for Android and iOS
- `apps/web` — browser application
- `packages/*` — shared domain, API, storage, UI, and feature modules
- `services/oauth-redirect-worker` — HTTPS redirect hop for Cloudflare OAuth (deployable)
- `services/cloudflare-api` — optional Worker API facade (planned)
- `docs` — architecture, security, licensing, API, and release documentation

## Prerequisites

- Node.js 22.13 or newer
- pnpm 10.28.2 (Corepack or the official pnpm installer)
- Android Studio for local Android native builds
- Xcode on macOS for local iOS native builds

## Getting started

```sh
pnpm install
pnpm dev:web
pnpm dev:mobile
```

Useful validation commands:

```sh
pnpm typecheck
pnpm build:web
pnpm --filter @cloudflarepilot/mobile exec expo export --platform android
```

A reviewed `pnpm-lock.yaml` is committed. Dependency resolution, vulnerability audit, and license inventory are complete for the current graph; see [docs/licensing](docs/licensing) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). This scaffold is not yet a production release.

## Security principles

1. Cloudflare API credentials are stored using platform-appropriate secure storage and are never sent to AI models, analytics, or application logs.
2. Cloudflare API calls use least-privilege API tokens. Global API keys are not the default authentication path.
3. AI-generated changes are proposals, not authority. Every write operation requires policy validation and explicit user approval.
4. Destructive operations require a fresh-state check and a separate confirmation.
5. D1 access is read-only by default. SQL writes require conservative statement classification and explicit approval.
6. Offline mutations are queued for review and conflict detection; destructive operations are never replayed automatically.
7. Web builds use a dedicated security model, including strict content-security policy and protection against cross-site scripting.

## Development status

M1 workspace and application shells are committed. Platform builds, Cloudflare API integration, AI backend, and offline synchronization are not production-ready until their dedicated milestones and tests are complete. See [M1 checklist](docs/release/m1-checklist.md).

## Licensing and attribution

The project includes its own licensing and third-party notices. Any separately licensed upstream material must retain its required notices. See [NOTICE](NOTICE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Reporting security issues

Please follow [SECURITY.md](SECURITY.md). Do not publish credentials, access tokens, or exploitable details in public issues.
