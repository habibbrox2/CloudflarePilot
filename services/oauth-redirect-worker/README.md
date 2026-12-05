# OAuth redirect hop

Cloudflare OAuth only accepts HTTPS redirect URLs. This tiny Worker forwards
`code`/`state` from Cloudflare's consent page back to the app's
`cloudflarepilot://oauth/callback` route. There are no secrets here: PKCE keeps
the code useless without the verifier stored on the device.

## Deploy

```sh
cd services/oauth-redirect-worker
npx wrangler deploy
```

Note the deployed URL, for example `https://cloudflarepilot-oauth.<subdomain>.workers.dev`.

## Configure Cloudflare

1. In the Cloudflare dashboard, create an OAuth app / client.
2. Set the redirect URL to `https://<your-worker>/oauth/callback`.
3. Enable only the scopes listed in `OAUTH_SCOPES` in
   `apps/mobile/services/oauth.ts` that you actually need.
4. Copy the client ID; there is no client secret (public client with PKCE).

## Configure the app

Set build-time environment variables (no values are committed):

```sh
EXPO_PUBLIC_OAUTH_CLIENT_ID=<client-id>
EXPO_PUBLIC_OAUTH_REDIRECT_URI=https://<your-worker>/oauth/callback
```

`app.config.ts` copies these into `expo.extra`, and `services/oauth.ts` shows the
"Continue with Cloudflare" button only when both are present and valid.
API token and Global API Key sign-in are unaffected.
