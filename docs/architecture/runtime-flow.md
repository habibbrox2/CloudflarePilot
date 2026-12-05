# Runtime user flow (initial setup)

This document records the intended first-run flow and what the code actually
does today. It is a design/verification note, not a claim of production
readiness.

## Intended flow

```text
App launch
  → splash → initialization → local configuration
  → welcome / onboarding (language → appearance → feature introduction, skippable)
  → connect Cloudflare (OAuth primary, API token alternative)
  → authentication + permission validation
  → account discovery → account selection
  → zone discovery → resource discovery → runtime dashboard
```

Routing rules:

| Condition | Destination |
| --- | --- |
| First launch | Onboarding |
| Returning user with saved config | Restore session, skip onboarding |
| No Cloudflare connection | Connect account screen |
| Authenticated, no account selected | Account selection |
| Valid session + selected account | Dashboard |
| Expired authentication | Re-authentication through refresh or login |

## Where it lives in code

- Splash: `apps/mobile/app.json` (`expo-splash-screen`); initialization in
  `apps/mobile/app/_layout.tsx` and `contexts/theme.tsx`, `contexts/auth.tsx`.
- Onboarding: `apps/mobile/app/onboarding.tsx`. Language (English/বাংলা) and
  appearance (light/dark/system) are chosen on the first slide and persisted;
  the slide is skippable. `locales/bn.json` falls back to English for untranslated keys.
- Connect: `apps/mobile/app/login.tsx`. OAuth is the primary entry point when
  configured; API token / Global API Key remain available as alternatives.
- OAuth: `apps/mobile/services/oauth.ts`. Authorization Code + PKCE (`S256`),
  mandatory `state` validation, 15-minute pending TTL, duplicate-code guard,
  no client secret in the app. Access and refresh tokens go to
  `expo-secure-store` on native. The HTTPS redirect hop is
  `services/oauth-redirect-worker/`.
- Permission validation and account discovery: `contexts/auth.tsx`
  (`fetchUser`, `CF.probePermissions`, `CF.getAccounts` with zone fallback).
- Account selection: `contexts/auth.tsx` (`needsAccountSelection`,
  `selectAccount`) and `apps/mobile/app/account-select.tsx`; the choice is
  persisted in `services/account-selection.ts`.
- Zone and resource screens: `app/zones.tsx`, `app/zone/[id]`, `app/products.tsx`
  and the product screens. Permission-gated items are hidden or read-only.

## OAuth feasibility (verified 2026-12-05)

Cloudflare's own documentation confirms:

- Self-managed OAuth clients support the OAuth 2.0 Authorization Code flow;
  browser/mobile/CLI clients use PKCE with `S256` and `token_endpoint_auth_method: none`.
- `refresh_token` is an optional grant; Cloudflare issues refresh tokens for
  clients that enable it.
- The S256 challenge must begin with an alphanumeric character. `beginOAuth()`
  regenerates the verifier until this holds.
- A client secret must never be embedded in the mobile app. OAuth exchange
  happens on the device against `dash.cloudflare.com`; no backend holds the
  client secret. A public OAuth client is required if any Cloudflare user
  should be able to sign in; private clients only allow the owner's account.

API token sign-in is a separate method and is never presented as OAuth.

## Known gaps

- Offline launch currently shows a retry screen rather than a cached workspace;
  there is no offline cache implementation yet.
- Per-account zone counts on selection cards are not fetched; permission
  summary comes from the sign-in probe.
- Resource visibility is enforced by Cloudflare token permissions and by
  hiding screens; there is no separate per-account policy engine.
- Native Android/iOS builds and on-device first-run QA have not been run in
  this repository session.
