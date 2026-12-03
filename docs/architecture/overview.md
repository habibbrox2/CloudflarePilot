# Architecture overview

## M1 target

CloudflarePilot starts as a modular monorepo with three execution surfaces:
Expo/React Native for Android and iOS, a dedicated browser app, and a Cloudflare
Worker API facade. Shared packages own domain contracts and feature policies.

## Workspace boundaries

- `apps/mobile`: native application shell and platform adapters.
- `apps/web`: browser application shell and browser-specific adapters.
- `packages/domain`: platform-neutral entities, result types, and policies.
- `packages/cloudflare-api`: typed Cloudflare API boundary.
- `packages/security`: credential, authorization, and approval contracts.
- `packages/localization`: locale resources and formatting.
- `services/cloudflare-api`: authenticated backend facade; secrets stay here.

Feature packages for DNS, monitoring, Workers, D1, AI CloudOps, and offline
sync will be introduced behind these boundaries in later milestones.

## Request flow

1. A platform adapter obtains a short-lived authenticated application session.
2. The application calls the Cloudflare API facade.
3. The facade authenticates the user and checks tenant/resource permissions.
4. Read operations are proxied using a narrowly scoped Cloudflare token.
5. Mutations pass policy validation, fresh-state checks, and an approval record.
6. Redacted audit metadata is recorded without secrets or sensitive payloads.

## AI boundary

The AI service receives only the minimum sanitized context required to propose
an operation. It never receives Cloudflare credentials. The model cannot call
Cloudflare APIs directly. A deterministic policy engine validates proposed
operations, and the user approves each mutation in the application.

## Offline boundary

Offline mode initially supports cached reads. Mutation queueing is introduced
only after idempotency, version conflict detection, authorization refresh, and
user review are implemented. Destructive operations are never auto-replayed.

## Platform strategy

Shared domain contracts and business rules are reused. Secure storage, SQL
storage, file handling, and editor surfaces use platform-specific adapters.
Android, iOS, and Web require independent build and test evidence.
