# Initial threat model

## Assets

- Cloudflare API tokens and account identifiers
- User identity and application sessions
- Zone, DNS, Worker, D1, and monitoring data
- AI prompts, generated proposals, and approval records
- Offline cache and pending operations

## Trust boundaries

- Device/browser to Cloudflare APIs (`api.cloudflare.com`)
- Device to Cloudflare Workers AI (`api.cloudflare.com/.../ai/run/...`) with the signed-in user's own token
- Cloudflare OAuth consent page → HTTPS redirect hop (`services/oauth-redirect-worker`) → app callback
- Optional self-hosted AI facade (`expo.extra.aiBaseUrl`), when configured
- Local storage to synchronized backend
- User approval UI to privileged mutation executor

## Primary threats and controls

| Threat | Required control |
| --- | --- |
| Token theft | OS secure storage on native; server-managed web sessions; least privilege; tokens only sent to `api.cloudflare.com`, never into AI prompts |
| XSS/session theft | CSP, output encoding, dependency review, no web token in browser storage |
| Prompt injection | External content sanitized before prompting; model output schema-validated; `ai-action-policy.ts` allowlists kinds/params and ignores model-provided destructive flags |
| Malicious OAuth callback | State + PKCE verifier checked on device, 15-minute TTL, duplicate-code guard, HTTPS-only redirect URI |
| Unauthorized mutation | Operation-scoped approval in the app; Cloudflare token permissions are the enforcement boundary (server-side authorization is not implemented) |
| Stale-state overwrite | Fetch current resource version before applying mutations |
| Destructive D1 query | Read-only default; parser/policy validation; explicit confirmation |
| Offline replay abuse | Reauthorization, idempotency, conflict review; no destructive auto-replay |
| Sensitive logging | Redaction, allowlisted metadata, secret scanning |

## Open design decisions

- Authentication provider: Cloudflare OAuth is available when a client id and HTTPS redirect hop are configured via `EXPO_PUBLIC_OAUTH_*`; API token sign-in remains the default. Session lifecycle/refresh is implemented in `services/oauth.ts`
- Cloudflare token custody model and per-user/per-account isolation
- Audit-log retention and privacy jurisdiction requirements
- Browser deployment origin and exact CSP
- Encryption-at-rest strategy for offline databases

These decisions must be resolved before production credentials or customer data
are accepted.
