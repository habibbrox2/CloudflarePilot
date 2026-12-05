/**
 * Dynamic Expo config.
 *
 * Public, non-secret integration values come from EXPO_PUBLIC_* environment
 * variables so nothing has to be committed to the repository. Missing or
 * invalid values stay empty, which keeps OAuth and the optional hosted AI
 * backend fail-closed. The API-token sign-in path does not depend on any of it.
 */
import appJson from './app.json';

type Env = Record<string, string | undefined>;
const env = ((globalThis as { process?: { env?: Env } }).process?.env ?? {}) as Env;

function text(value: string | undefined): string {
  return (value ?? '').trim();
}

function https(value: string | undefined): string {
  const candidate = text(value).replace(/\/+$/, '');
  return /^https:\/\/\S+$/.test(candidate) ? candidate : '';
}

export default function config({ config: staticConfig }: { config?: { expo?: Record<string, unknown> } } = {}) {
  const base = (staticConfig?.expo ?? (appJson as { expo: Record<string, unknown> }).expo) as Record<string, unknown>;
  const extra = (base.extra ?? {}) as Record<string, unknown>;

  return {
    ...(staticConfig ?? { expo: base }),
    expo: {
      ...base,
      extra: {
        ...extra,
        aiBaseUrl: https(env.EXPO_PUBLIC_AI_BASE_URL),
        oauthClientId: text(env.EXPO_PUBLIC_OAUTH_CLIENT_ID),
        oauthRedirectUri: https(env.EXPO_PUBLIC_OAUTH_REDIRECT_URI),
        workersAiModel: text(env.EXPO_PUBLIC_WORKERS_AI_MODEL) || '@cf/google/gemma-4-26b-a4b-it',
      },
    },
  };
}
