# Agent instructions

## Repository boundaries

- This repository is `habibbrox2/CloudflarePilot`.
- Do not modify or copy from `imtaqin/CFMobile` unless a future task explicitly
  authorizes a narrowly scoped, license-reviewed migration.
- Do not change product branding or introduce upstream app identifiers,
  backend URLs, analytics IDs, ad IDs, or EAS project IDs.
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
