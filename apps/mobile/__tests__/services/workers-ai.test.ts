import { rest } from '../../test-utils/msw';
import { server } from '../../test-utils/server';
import { API_BASE, initTestClient } from '../../test-utils/cf-client';
import * as api from '@/services/cloudflare';

beforeAll(async () => {
  await initTestClient();
});

describe('Workers AI client', () => {
  const accountId = 'a'.repeat(32);
  const model = '@cf/google/gemma-4-26b-a4b-it';

  it('runs a model on the signed-in account', async () => {
    server.use(
      rest.post(`${API_BASE}/accounts/${accountId}/ai/run/${model}`, (_req, res, ctx) =>
        res(ctx.json({ success: true, result: { response: 'ok' }, errors: [], messages: [] }))
      )
    );
    const result = await api.runWorkersAi<{ response?: string }>(accountId, model, {
      messages: [{ role: 'user', content: 'hi' }],
    });
    expect(result.response).toBe('ok');
  });

  it('rejects malformed account and model ids before any request', async () => {
    await expect(api.runWorkersAi('bad', model, {})).rejects.toThrow('Invalid Cloudflare account id');
    await expect(api.runWorkersAi(accountId, 'gemma-4', {})).rejects.toThrow('Invalid Workers AI model id');
    await expect(api.runWorkersAi(accountId, '@cf/google/', {})).rejects.toThrow('Invalid Workers AI model id');
  });
});
