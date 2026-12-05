/**
 * Minimal HTTPS redirect hop for Cloudflare OAuth.
 *
 * Cloudflare only accepts https redirect URLs, while the app receives the
 * authorization code on cloudflarepilot://oauth/callback. This Worker forwards
 * the one-time code + state to the app. It never sees a token or a client
 * secret: the PKCE verifier stays on the device.
 */
export interface Env {
  APP_RETURN: string;
}

const ALLOWED_SCHEMES = new Set(['cloudflarepilot:']);

function redirect(target: URL): Response {
  return new Response(null, { status: 302, headers: { Location: target.toString() } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== '/oauth/callback') {
      return new Response('Not found', { status: 404 });
    }

    const target = new URL(env.APP_RETURN || 'cloudflarepilot://oauth/callback');
    if (!ALLOWED_SCHEMES.has(target.protocol)) {
      return new Response('Invalid app return URL', { status: 500 });
    }

    const error = url.searchParams.get('error');
    if (error) {
      target.searchParams.set('error', error.slice(0, 120));
      const description = url.searchParams.get('error_description');
      if (description) target.searchParams.set('error_description', description.slice(0, 300));
      return redirect(target);
    }

    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    if (!code || !state || code.length > 4096 || state.length > 256) {
      return new Response('Invalid OAuth callback', { status: 400 });
    }
    target.searchParams.set('code', code);
    target.searchParams.set('state', state);
    return redirect(target);
  },
};
