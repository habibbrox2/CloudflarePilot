import * as api from '@/services/cloudflare';
import type { ActionProposal, ChatContext } from '@/services/ai';
import { DESTRUCTIVE, REQUIRES, validateActionParams } from '@/services/ai-action-policy';

/**
 * Maps an ActionProposal.kind (produced by the AI policy layer) to the real
 * Cloudflare API call. This is the only place an AI-proposed action turns into
 * an actual mutation — the model can never call the Cloudflare API itself.
 *
 * Both the destructive flag and the parameters come from ai-action-policy, not
 * from the model. Parameters are validated again here before any API call.
 */
interface ActionHandler {
  run: (params: Record<string, any>, ctx: ChatContext) => Promise<any>;
}

export const ACTION_REGISTRY: Record<string, ActionHandler> = {
  'dns.create': {
    run: (p, ctx) => api.createDnsRecord(ctx.zoneId!, {
      type: p.type,
      name: p.name,
      content: p.content,
      ttl: p.ttl,
      proxied: p.proxied,
      priority: p.priority,
      comment: p.comment,
    }),
  },
  'dns.update': {
    run: (p, ctx) => api.updateDnsRecord(ctx.zoneId!, p.id, {
      type: p.type,
      name: p.name,
      content: p.content,
      ttl: p.ttl,
      proxied: p.proxied,
      priority: p.priority,
      comment: p.comment,
    }),
  },
  'dns.delete': {
    run: (p, ctx) => api.deleteDnsRecord(ctx.zoneId!, p.id),
  },
  'zone.setting': {
    run: (p, ctx) => api.updateZoneSetting(ctx.zoneId!, p.settingId, p.value),
  },
  'zone.pause': {
    run: (_p, ctx) => api.pauseZone(ctx.zoneId!),
  },
  'zone.unpause': {
    run: (_p, ctx) => api.unpauseZone(ctx.zoneId!),
  },
  'cache.purge_all': {
    run: (_p, ctx) => api.purgeAllCache(ctx.zoneId!),
  },
  'cache.purge_urls': {
    run: (p, ctx) => api.purgeUrls(ctx.zoneId!, p.files),
  },
  // registrar.update is intentionally not proposable by the model; it stays
  // available to the rest of the app but is not part of the AI allowlist.
};

export function isKnownAction(kind: string): boolean {
  return kind in ACTION_REGISTRY;
}

export function isDestructive(kind: string): boolean {
  return DESTRUCTIVE[kind] ?? true;
}

/** Reason the action can't run yet (missing zone/account context), or null if it's ready. */
export function missingContext(kind: string, ctx: ChatContext): 'zoneId' | 'accountId' | null {
  for (const req of REQUIRES[kind] ?? []) {
    if (!ctx[req]) return req;
  }
  return null;
}

export async function executeAction(action: ActionProposal, ctx: ChatContext): Promise<any> {
  const handler = ACTION_REGISTRY[action.kind];
  if (!handler) throw new Error(`Unknown action: ${action.kind}`);
  const missing = missingContext(action.kind, ctx);
  if (missing) throw new Error(`Missing ${missing} for this action`);
  const params = validateActionParams(action.kind, action.params);
  if (!params) throw new Error('Invalid action parameters');
  return handler.run(params, ctx);
}
