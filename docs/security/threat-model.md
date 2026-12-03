# Initial threat model

## Assets

- Cloudflare API tokens and account identifiers
- User identity and application sessions
- Zone, DNS, Worker, D1, and monitoring data
- AI prompts, generated proposals, and approval records
- Offline cache and pending operations

## Trust boundaries

- Device/browser to CloudflarePilot API
- CloudflarePilot API to Cloudflare APIs
- CloudflarePilot API to AI providers
- Local storage to synchronized backend
- User approval UI to privileged mutation executor

## Primary threats and controls

| Threat | Required control |
| --- | --- |
| Token theft | OS secure storage on native; server-managed web sessions; least privilege |
| XSS/session theft | CSP, output encoding, dependency review, no web token in browser storage |
| Prompt injection | Treat external content as untrusted; structured proposals; deterministic policy |
| Unauthorized mutation | Server-side authorization and operation-scoped approval |
| Stale-state overwrite | Fetch current resource version before applying mutations |
| Destructive D1 query | Read-only default; parser/policy validation; explicit confirmation |
| Offline replay abuse | Reauthorization, idempotency, conflict review; no destructive auto-replay |
| Sensitive logging | Redaction, allowlisted metadata, secret scanning |

## Open design decisions

- Authentication provider and session lifecycle
- Cloudflare token custody model and per-user/per-account isolation
- Audit-log retention and privacy jurisdiction requirements
- Browser deployment origin and exact CSP
- Encryption-at-rest strategy for offline databases

These decisions must be resolved before production credentials or customer data
are accepted.
