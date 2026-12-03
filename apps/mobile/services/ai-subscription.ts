import { useEffect, useState } from 'react';
import { getQuota, onUsageChanged, AiQuota } from './ai';

/**
 * CloudflarePilot has no paid AI tier in this build. The upstream module sold
 * a monthly subscription through Google Play and unlocked a higher worker
 * quota on purchase. This build keeps the quota display but removes billing
 * entirely, so AI usage is always whatever the configured backend grants.
 *
 * Reintroducing a subscription needs a reviewed billing integration, a store
 * product, a receipt-verifying backend, and a privacy-policy update.
 */

let cachedQuota: AiQuota | null = null;
const listeners = new Set<(q: AiQuota | null) => void>();

function emit(q: AiQuota | null) {
  cachedQuota = q;
  listeners.forEach((listener) => listener(cachedQuota));
}

/** No paid plan exists, so there is no price to display. */
export async function getSubscriptionPrice(): Promise<string | null> {
  return null;
}

/** No purchase flow exists in this build. */
export async function subscribeAi(): Promise<void> {
  throw new Error('billing-unavailable');
}

/** Read the current quota; nothing to restore because nothing is sold. */
export async function syncSubscription(): Promise<AiQuota | null> {
  const quota = await getQuota();
  emit(quota);
  return cachedQuota;
}

/** No purchases can arrive because no billing client is wired up. */
export async function handlePurchase(_purchase: unknown): Promise<boolean> {
  return false;
}

export async function refreshQuota(): Promise<AiQuota | null> {
  const quota = await getQuota();
  emit(quota);
  return cachedQuota;
}

export function currentQuota(): AiQuota | null {
  return cachedQuota;
}

// Every AI request spends quota on the backend, so pull the new numbers back
// instead of leaving the counter on screen stale until the next launch.
onUsageChanged(() => {
  refreshQuota().catch(() => {});
});

/** Reactive AI quota for components. */
export function useAiQuota(): { quota: AiQuota | null; refresh: () => Promise<void> } {
  const [quota, setQuota] = useState<AiQuota | null>(cachedQuota);

  useEffect(() => {
    const listener = (q: AiQuota | null) => setQuota(q);
    listeners.add(listener);
    if (!cachedQuota) refreshQuota().catch(() => {});
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    quota,
    refresh: async () => {
      await refreshQuota();
    },
  };
}
