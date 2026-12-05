const mockExtra: Record<string, unknown> = {};
const mockGetAuthConfig = jest.fn();
const mockRunWorkersAi = jest.fn();

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: mockExtra } },
}));

jest.mock('@/services/cloudflare', () => ({
  getAuthConfig: () => mockGetAuthConfig(),
  runWorkersAi: (...args: unknown[]) => mockRunWorkersAi(...args),
}));

function load() {
  jest.resetModules();
  return require('@/services/ai') as typeof import('@/services/ai');
}

const ACCOUNT = 'a'.repeat(32);
const tokenSession = { method: 'token' as const, apiToken: 'user-token' };

beforeEach(() => {
  jest.clearAllMocks();
  for (const key of Object.keys(mockExtra)) delete mockExtra[key];
  mockGetAuthConfig.mockReturnValue(tokenSession);
  mockRunWorkersAi.mockResolvedValue({ response: '{}' });
});

describe('Workers AI availability', () => {
  it('is hidden without a signed-in account', async () => {
    mockGetAuthConfig.mockReturnValue(null);
    const ai = load();
    await expect(ai.chatAssistant({ messages: [], context: {}, language: 'en' }))
      .rejects.toMatchObject({ code: 'config' });
  });

  it('turns on when the user has a session and an account is selected', () => {
    const ai = load();
    expect(ai.AI_CONFIGURED).toBe(false);
    ai.setAiAccountId(ACCOUNT);
    expect(ai.AI_CONFIGURED).toBe(true);
    ai.setAiAccountId('not-a-valid-account-id');
    expect(ai.AI_CONFIGURED).toBe(false);
  });
});

describe('Workers AI chat', () => {
  function configured() {
    mockGetAuthConfig.mockReturnValue(tokenSession);
    const ai = load();
    ai.setAiAccountId(ACCOUNT);
    return ai;
  }

  it('calls the user account and turns model output into checked proposals', async () => {
    mockRunWorkersAi.mockResolvedValue({
      response: JSON.stringify({
          reply: 'Add an SPF record.',
          actions: [
            {
              kind: 'dns.create', label: 'Add record', destructive: true, extra: 'ignored',
              params: { type: 'TXT', name: 'example.com', content: 'v=spf1 -all', ttl: 300, proxied: true, extra: 'ignored' },
            },
            { kind: 'zone.pause', label: 'Pause', destructive: false, params: { evil: 1 } },
            { kind: 'not.allowed', label: 'Nope', params: {} },
          ],
        }),
    });
    const ai = configured();
    const res = await ai.chatAssistant({
      messages: [{ role: 'user', content: 'Help me set up SPF' }],
      context: { accountId: ACCOUNT, zoneName: 'example.com' },
      language: 'en',
    });

    expect(mockRunWorkersAi.mock.calls[0][0]).toBe(ACCOUNT);
    expect(mockRunWorkersAi.mock.calls[0][1]).toMatch(/^@cf\//);
    expect(res.reply).toBe('Add an SPF record.');
    expect(res.actions).toHaveLength(2);
    expect(res.actions[0]).toMatchObject({ kind: 'dns.create', destructive: false });
    expect(res.actions[0]?.params).not.toHaveProperty('extra');
    expect(res.actions[0]?.params.proxied).toBe(false);
    expect(res.actions[1]).toMatchObject({ kind: 'zone.pause', destructive: true });
    expect(res.actions[1]?.params).toEqual({});
  });

  it('never sends a credential-looking string to the model', async () => {
    const secret = 'sk-live-abcdefghijklmnopqrstuvwxyz123456';
    const ai = configured();
    await ai.chatAssistant({
      messages: [{ role: 'user', content: `My token is Bearer ${secret}` }],
      context: { accountId: ACCOUNT, settings: { note: `${secret}` } },
      language: 'en',
    });
    const prompt = JSON.stringify(mockRunWorkersAi.mock.calls[0]?.[2]);
    expect(prompt).not.toContain(secret);
    expect(prompt).toContain('[redacted]');
  });

  it('surfaces the Cloudflare permission message', async () => {
    const ai = configured();
    mockRunWorkersAi.mockRejectedValueOnce({
      response: { status: 403, data: { errors: [{ code: 10000, message: 'Workers AI requires a payment method' }] } },
      message: 'Forbidden',
    });
    await expect(ai.chatAssistant({ messages: [], context: {}, language: 'en' }))
      .rejects.toMatchObject({ code: 'permission', message: 'Workers AI requires a payment method' });
  });

  it('reads OpenAI-compatible choices output', async () => {
    const ai = configured();
    mockRunWorkersAi.mockResolvedValueOnce({
      choices: [{ message: { content: JSON.stringify({ reply: 'Hello from choices', actions: [] }) } }],
    });
    const res = await ai.chatAssistant({ messages: [], context: {}, language: 'en' });
    expect(res.reply).toBe('Hello from choices');
  });

  it('keeps a plain-text chat answer instead of failing on non-JSON output', async () => {
    const ai = configured();
    mockRunWorkersAi.mockResolvedValueOnce({ response: 'Your site is slow because the origin takes 3s to respond.' });
    const res = await ai.chatAssistant({ messages: [], context: {}, language: 'en' });
    expect(res.reply).toContain('origin takes 3s');
    expect(res.actions).toEqual([]);
  });

  it('still reports a malformed response for non-chat endpoints', async () => {
    const ai = configured();
    mockRunWorkersAi.mockResolvedValue({ response: 'not json' });
    await expect(ai.auditZone({
      zoneName: 'example.com', settings: {}, dnsSummary: [], hasDmarc: false, hasSpf: true, threats24h: 0, language: 'en',
    })).rejects.toMatchObject({ code: 'server' });
  });
});
