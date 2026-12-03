/**
 * CloudflarePilot does not ship in-app purchases or advertising in this build.
 *
 * The upstream implementation sold an ad-removal SKU through Google Play and
 * used reward ads to unlock screens. CloudflarePilot ships with no ads, so the
 * entitlement layer is reduced to a single "unlocked" constant while keeping
 * the same public API for screens and hooks that read it.
 *
 * Reintroducing monetisation requires a reviewed billing integration, store
 * product configuration, and a privacy-policy update.
 */

export const PREMIUM_SKU = 'cloudflarepilot_premium';

/** No billing client is initialised in this build. */
export function isBillingAvailable(): boolean {
  return false;
}

/** Everything is unlocked: there is no paid tier and no ad gate. */
export function isPremium(): boolean {
  return true;
}

/** No-op retained for startup wiring. */
export async function initPremium(): Promise<void> {}

/** No store products are configured. */
export async function getPremiumPrice(): Promise<string | null> {
  return null;
}

export async function purchasePremium(): Promise<void> {
  throw new Error('billing-unavailable');
}

export async function restorePremium(): Promise<boolean> {
  return false;
}

export function usePremium(): boolean {
  return true;
}

/** Kept for callers that subscribe to entitlement changes. */
export function subscribePremium(_listener: (value: boolean) => void): () => void {
  return () => {};
}
