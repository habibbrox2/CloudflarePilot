const mockExtra: Record<string, unknown> = {};

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: mockExtra } },
}));

let SecureStore: any;

function load() {
  return require('@/services/oauth') as typeof import('@/services/oauth');
}

const store: Record<string, string> = {};

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
  SecureStore = require('expo-secure-store');
  for (const key of Object.keys(mockExtra)) delete mockExtra[key];
  for (const key of Object.keys(store)) delete store[key];
  globalThis.fetch = jest.fn() as any;
  SecureStore.getItemAsync.mockImplementation(async (k: string) => store[k] ?? null);
  SecureStore.setItemAsync.mockImplementation(async (k: string, v: string) => { store[k] = v; });
  SecureStore.deleteItemAsync.mockImplementation(async (k: string) => { delete store[k]; });
});

describe('OAuth configuration', () => {
  it('stays disabled when the client id or an https redirect is missing', async () => {
    mockExtra.oauthClientId = 'client-123';
    mockExtra.oauthRedirectUri = 'http://insecure.example.com/callback';
    const oauth = load();
    expect(oauth.OAUTH_REDIRECT_URI).toBe('');
    expect(oauth.OAUTH_CONFIGURED).toBe(false);
    await expect(oauth.beginOAuth(false)).rejects.toThrow('not configured');
  });

  it('enables the flow from expo.extra values', async () => {
    mockExtra.oauthClientId = 'client-123';
    mockExtra.oauthRedirectUri = 'https://auth.example.com/oauth/callback';
    const oauth = load();
    expect(oauth.OAUTH_CONFIGURED).toBe(true);

    const url = new URL(await oauth.beginOAuth(false));
    expect(url.origin + url.pathname).toBe('https://dash.cloudflare.com/oauth2/auth');
    expect(url.searchParams.get('client_id')).toBe('client-123');
    expect(url.searchParams.get('redirect_uri')).toBe('https://auth.example.com/oauth/callback');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9]/);
    expect(url.searchParams.get('state')).toBeTruthy();
    expect(url.searchParams.get('scope')).toContain('offline_access');
  });
});

describe('OAuth PKCE exchange', () => {
  beforeEach(() => {
    mockExtra.oauthClientId = 'client-123';
    mockExtra.oauthRedirectUri = 'https://auth.example.com/oauth/callback';
  });

  it('rejects a state the device did not start with', async () => {
    const oauth = load();
    await oauth.beginOAuth(false);
    await expect(oauth.completeOAuth('code-1', 'forged')).rejects.toThrow('no longer valid');
  });

  it('redeems the code once and returns a token-backed config', async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ access_token: 'access-1', refresh_token: 'refresh-1', expires_in: 3600 }),
    });
    const oauth = load();
    await oauth.beginOAuth(false);
    const pending = JSON.parse(await SecureStore.getItemAsync('cf_oauth_pending'));

    const result = await oauth.completeOAuth('code-1', pending.state);
    expect(result?.config).toMatchObject({
      method: 'oauth', apiToken: 'access-1', refreshToken: 'refresh-1',
    });
    expect(result?.config.expiresAt).toBeGreaterThan(Date.now());
    expect(await oauth.completeOAuth('code-1', pending.state)).toBeNull();

    const body = (globalThis.fetch as jest.Mock).mock.calls[0][1].body as string;
    expect(body).toContain('code_verifier=');
    expect(body).not.toContain('client_secret');
  });

  it('refreshes and revokes with the configured client id', async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ access_token: 'access-2' }),
    });
    const oauth = load();
    const next = await oauth.refreshOAuth({
      method: 'oauth', apiToken: 'old', refreshToken: 'refresh-1',
    });
    expect(next.apiToken).toBe('access-2');
    expect((globalThis.fetch as jest.Mock).mock.calls[0][1].body).toContain('grant_type=refresh_token');

    await oauth.revokeOAuth({ method: 'oauth', apiToken: 'access-2', refreshToken: 'refresh-1' });
    expect((globalThis.fetch as jest.Mock).mock.calls[1][1].body).toContain('client_id=client-123');
  });
});
