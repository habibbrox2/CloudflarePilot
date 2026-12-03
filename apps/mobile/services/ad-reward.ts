import { Platform } from 'react-native';

/**
 * Day passes earned by watching a rewarded ad are disabled in CloudflarePilot:
 * the app ships without advertising or a rewards backend.
 *
 * The exports mirror the upstream API so feature screens can stay unchanged.
 * Every gate reports "locked", and no pass can be granted locally.
 */

export const DAILY_CAP = 0;

/** No ad unit is configured. */
export const REWARDED_AD_UNIT_ID = '';

export type FeatureKey = string;

export async function initAdReward(): Promise<void> {
  // No rewarded-ad SDK is initialised.
  void Platform;
}

export function isUnlocked(_feature: FeatureKey): boolean {
  return false;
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
  // Passes cannot be granted without a verified ad callback.
}

export function useUnlocked(_feature: FeatureKey): boolean {
  return false;
}

export function useUnlockedMap(features: FeatureKey[]): Record<FeatureKey, boolean> {
  return Object.fromEntries(features.map((feature) => [feature, false]));
}

export function reset(): void {
  // Nothing to reset.
}
