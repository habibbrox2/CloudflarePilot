# Security policy

## Reporting

Do not report vulnerabilities, credentials, API tokens, or exploitable details
in public issues. Use GitHub's private vulnerability reporting when enabled for
this repository. Until then, contact the repository owner through a private
channel.

## Credential handling

- Use scoped Cloudflare API tokens; do not request or store the Global API Key
  as the default authentication method.
- Never commit secrets or place them in app configuration, source maps, logs,
  analytics, crash reports, or AI prompts.
- Mobile credentials must use OS-backed secure storage.
- Web credentials must not be persisted in localStorage or sessionStorage.
  Prefer short-lived server-managed sessions and secure, HttpOnly, SameSite
  cookies; evaluate CSRF protection and CSP with the web threat model.
- Backend provider credentials remain server-side.

## Privileged operations

- Enforce authorization on the server for every operation.
- AI output is untrusted input and must be schema-validated.
- Require explicit, operation-specific user approval before writes.
- Re-fetch resource state immediately before applying a change.
- Require separate confirmation for destructive or irreversible actions.
- Record minimal, redacted audit metadata; never log secrets or full request
  bodies containing credentials.

## Data and offline behavior

- Minimize collection and retention; publish accurate privacy disclosures.
- Encrypt sensitive local data where platform support permits.
- Treat offline mutations as pending proposals. Revalidate permissions and
  resource versions on reconnect.
- Never automatically replay destructive actions.
