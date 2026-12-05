/**
 * CloudflarePilot ships without advertising, subscriptions or paid tiers:
 * every feature is unlocked for everyone. The rewarded-ad day-pass API is kept
 * as a no-op so existing screens and hooks stay compatible.
 */

export const DAILY_CAP = 0;

/** No ad unit is configured. */
export const REWARDED_AD_UNIT_ID = '';

export type FeatureKey = string;

export async function initAdReward(): Promise<void> {
  // No rewarded-ad SDK is initialised.
}

/** Everything is unlocked; there is no premium or ad gate. */
export function isUnlocked(_feature: FeatureKey): boolean {
  return true;
}

export function passExpiresAt(_feature: FeatureKey): Date | null {
  return null;
}

export function passHoursLeft(_feature: FeatureKey): number {
  return 0;
}

export function viewsLeftToday(): number {
  return 0;
}

export function noteAdWatched(): void {
  // Rewarded ads are not available.
}

export function grantPass(_feature: FeatureKey): void {
  // Nothing to grant: features are always unlocked.
}

export function useUnlocked(_feature: FeatureKey): boolean {
  return true;
}

export function useUnlockedMap(features: FeatureKey[]): Record<FeatureKey, boolean> {
  return Object.fromEntries(features.map((feature) => [feature, true]));
}

export function reset(): void {
  // Nothing to reset.
}
