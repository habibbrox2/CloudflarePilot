import { Linking, Platform } from 'react-native';

/**
 * Store listing for this build. Updates are delivered through Google Play; the
 * in-app "flexible update" flow from upstream required the Play Core update
 * library and a configured Play listing, so this build opens the listing
 * instead of driving an in-app update session.
 */
export const PLAY_URL =
  'https://play.google.com/store/apps/details?id=online.broxlab.cloudflarepilot';

/** No in-app update session is started in this build. */
export async function checkPlayUpdate(): Promise<void> {
  void Platform;
}

/** Always false: the listing is authoritative, not an in-app check. */
export async function hasPlayUpdate(): Promise<boolean> {
  return false;
}

/** Open the store listing for a manual update. */
export async function startPlayUpdate(): Promise<void> {
  openPlayListing();
}

export function openPlayListing(): void {
  Linking.openURL(PLAY_URL).catch(() => {});
}
