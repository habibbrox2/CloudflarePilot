import type { ActionProposal } from './ai';

/**
 * Server-independent policy for AI-proposed actions. This is the deterministic
 * check that sits between model output and the Cloudflare mutation executor:
 * a model can only ever emit a kind + params that pass this module. The `label`
 * and `destructive` flags it sends are ignored.
 */

export const ACTION_KINDS = [
  'dns.create', 'dns.update', 'dns.delete',
  'zone.setting', 'zone.pause', 'zone.unpause',
  'cache.purge_all', 'cache.purge_urls',
] as const;

export const DESTRUCTIVE: Record<string, boolean> = {
  'dns.create': false,
  'dns.update': false,
  'dns.delete': true,
  'zone.setting': false,
  'zone.pause': true,
  'zone.unpause': false,
  'cache.purge_all': true,
  'cache.purge_urls': false,
};

export const REQUIRES: Record<string, ('zoneId' | 'accountId')[]> = {
  'dns.create': ['zoneId'],
  'dns.update': ['zoneId'],
  'dns.delete': ['zoneId'],
  'zone.setting': ['zoneId'],
  'zone.pause': ['zoneId'],
  'zone.unpause': ['zoneId'],
  'cache.purge_all': ['zoneId'],
  'cache.purge_urls': ['zoneId'],
};

const DNS_TYPES = new Set(['A', 'AAAA', 'CNAME', 'TXT', 'MX', 'NS', 'SRV', 'CAA']);

const ZONE_SETTINGS: Record<string, (value: unknown) => unknown | null> = {
  ssl: (v) => (['off', 'flexible', 'full', 'strict'].includes(String(v)) ? String(v) : null),
  security_level: (v) => (['essentially_off', 'low', 'medium', 'high', 'under_attack'].includes(String(v)) ? String(v) : null),
  development_mode: (v) => (['on', 'off'].includes(String(v)) ? String(v) : null),
  cache_level: (v) => (['aggressive', 'basic', 'simplified'].includes(String(v)) ? String(v) : null),
  always_online: (v) => (['on', 'off'].includes(String(v)) ? String(v) : null),
  email_obfuscation: (v) => (['on', 'off'].includes(String(v)) ? String(v) : null),
  hotlink_protection: (v) => (['on', 'off'].includes(String(v)) ? String(v) : null),
  browser_cache_ttl: (v) => (typeof v === 'number' && v >= 0 && v <= 31536000 ? v : null),
};

export function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function asStr(value: unknown, max = 2000): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

export function asNum(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export function asBool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function asArr(value: unknown, max = 10): unknown[] {
  return Array.isArray(value) ? value.slice(0, max) : [];
}

export function asEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? value as T : fallback;
}

function dnsParams(params: Record<string, unknown>, withId: boolean): Record<string, unknown> | null {
  const type = String(params.type ?? '').toUpperCase();
  const name = asStr(params.name, 200);
  const content = asStr(params.content, 500);
  if (!DNS_TYPES.has(type) || !name || !content || /\s/.test(name)) return null;
  if (type === 'MX' || type === 'SRV') {
    const priority = asNum(params.priority, 0, 65535, 10);
    return { type, name, content, ttl: asNum(params.ttl, 1, 86400, 1), proxied: false, priority };
  }
  const out: Record<string, unknown> = {
    type,
    name,
    content,
    ttl: asNum(params.ttl, 1, 86400, 1),
    // Only proxyable record types may be proxied.
    proxied: ['A', 'AAAA', 'CNAME'].includes(type) ? asBool(params.proxied) : false,
  };
  const comment = asStr(params.comment, 100);
  if (comment) out.comment = comment;
  if (withId) {
    const id = asStr(params.id, 64);
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return null;
    out.id = id;
  }
  return out;
}

/** Rebuild params from an allowlist. Unknown keys and out-of-range values never reach the executor. */
export function validateActionParams(kind: string, raw: unknown): Record<string, unknown> | null {
  const p = asObj(raw);
  switch (kind) {
    case 'dns.create':
      return dnsParams(p, false);
    case 'dns.update':
      return dnsParams(p, true);
    case 'dns.delete': {
      const id = asStr(p.id, 64);
      return /^[A-Za-z0-9_-]{8,64}$/.test(id) ? { id } : null;
    }
    case 'zone.setting': {
      const settingId = asStr(p.settingId, 60);
      const check = ZONE_SETTINGS[settingId];
      if (!check) return null;
      const value = check(p.value);
      return value === null ? null : { settingId, value };
    }
    case 'zone.pause':
    case 'zone.unpause':
    case 'cache.purge_all':
      return {};
    case 'cache.purge_urls': {
      const files = asArr(p.files, 30)
        .map((f) => asStr(f, 2000))
        .filter((f) => /^https:\/\/\S+$/.test(f));
      return files.length > 0 ? { files } : null;
    }
    default:
      return null;
  }
}

const LABELS: Record<string, string> = {
  'dns.create': 'Create DNS record',
  'dns.update': 'Update DNS record',
  'dns.delete': 'Delete DNS record',
  'zone.setting': 'Change zone setting',
  'zone.pause': 'Pause zone',
  'zone.unpause': 'Unpause zone',
  'cache.purge_all': 'Purge all cache',
  'cache.purge_urls': 'Purge selected URLs',
};

/** Model output → a safe proposal. Returns null when the proposal is not allowed. */
export function normalizeProposal(raw: unknown, index: number): ActionProposal | null {
  const o = asObj(raw);
  if (typeof o.kind !== 'string' || !(o.kind in DESTRUCTIVE)) return null;
  const params = validateActionParams(o.kind, o.params);
  if (!params) return null;
  const kind = o.kind;
  return {
    id: `ai-${index + 1}-${Date.now().toString(36)}`,
    kind,
    label: asStr(o.label, 120) || LABELS[kind] || kind,
    destructive: DESTRUCTIVE[kind] ?? true,
    params,
  };
}
