import { Linking } from 'react-native';
import { checkForUpdate } from './version-check';

/**
 * Lightweight update check. No Play Core / in-app update SDK is used: the app
 * checks GitHub's latest release and, when asked, opens the store listing (or
 * the release page when no store listing is configured).
 */
export const PLAY_URL =
  'https://play.google.com/store/apps/details?id=online.broxlab.cloudflarepilot';

interface UpdateState {
  hasUpdate: boolean;
  releaseUrl: string;
}

let cached: UpdateState = { hasUpdate: false, releaseUrl: '' };
let inFlight: Promise<void> | null = null;

/** Called once at startup; concurrent callers share the same check. */
export async function checkPlayUpdate(): Promise<void> {
  if (inFlight) return inFlight;
  inFlight = (async () => {
    const info = await checkForUpdate();
    cached = {
      hasUpdate: info?.hasUpdate ?? false,
      releaseUrl: info?.releaseUrl ?? '',
    };
  })();
  return inFlight;
}

export async function hasPlayUpdate(): Promise<boolean> {
  await checkPlayUpdate();
  return cached.hasUpdate;
}

/** Open the store listing, falling back to the GitHub release page. */
export async function startPlayUpdate(): Promise<void> {
  const url = cached.releaseUrl || PLAY_URL;
  try {
    await Linking.openURL(url);
  } catch {
    await Linking.openURL(PLAY_URL).catch(() => {});
  }
}

export function openPlayListing(): void {
  Linking.openURL(PLAY_URL).catch(() => {});
}
