import { Linking, Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import { checkForUpdate, VersionInfo } from './version-check';

/**
 * Self-update for sideloaded Android builds.
 *
 * The app checks GitHub's latest release, downloads the signed APK the
 * release workflow published, and hands it to Android's package installer.
 * Android always shows its own confirmation dialog; nothing installs silently.
 * The installer also verifies the APK signature against the installed app, so
 * a tampered download is rejected even without a checksum check here.
 *
 * Play Protect may still scan the APK and show a warning for apps installed
 * outside Google Play. That prompt is controlled by Google and must never be
 * disabled; the UI explains it instead.
 */
export const PLAY_URL =
  'https://play.google.com/store/apps/details?id=online.broxlab.cloudflarepilot';

let cached: VersionInfo | null = null;
let inFlight: Promise<void> | null = null;

/** Called once at startup; concurrent callers share the same check. */
export async function checkPlayUpdate(): Promise<void> {
  if (inFlight) return inFlight;
  inFlight = (async () => {
    cached = await checkForUpdate();
  })();
  return inFlight;
}

export async function hasPlayUpdate(): Promise<boolean> {
  await checkPlayUpdate();
  return cached?.hasUpdate ?? false;
}

/** Latest release information, after a check. */
export async function getUpdateInfo(): Promise<VersionInfo | null> {
  await checkPlayUpdate();
  return cached;
}

/** Open the store listing, falling back to the GitHub release page. */
export async function startPlayUpdate(): Promise<void> {
  const url = cached?.releaseUrl || PLAY_URL;
  try {
    await Linking.openURL(url);
  } catch {
    await Linking.openURL(PLAY_URL).catch(() => {});
  }
}

export function openPlayListing(): void {
  Linking.openURL(PLAY_URL).catch(() => {});
}

export type UpdateProgress = (receivedBytes: number, totalBytes: number) => void;

/** Download the latest signed APK into the cache and return a content:// URI the installer can read. */
export async function downloadUpdateApk(onProgress?: UpdateProgress): Promise<string> {
  await checkPlayUpdate();
  if (!cached?.apkUrl) throw new Error('No update APK available');

  const target = `${FileSystem.cacheDirectory}cloudflarepilot-${cached.latest}.apk`;
  await FileSystem.deleteAsync(target, { idempotent: true });

  const download = FileSystem.createDownloadResumable(
    cached.apkUrl,
    target,
    { headers: { Accept: 'application/octet-stream' } },
    (progress) => onProgress?.(progress.totalBytesWritten, progress.totalBytesExpectedToWrite)
  );
  const result = await download.downloadAsync();
  if (!result?.uri) throw new Error('Update download failed');

  const info = await FileSystem.getInfoAsync(result.uri);
  if (!info.exists || info.size === 0) throw new Error('Update download is incomplete');

  return FileSystem.getContentUriAsync(result.uri);
}

/** Hand an APK content URI to Android's package installer (it shows its own confirmation). */
export async function installApk(contentUri: string): Promise<void> {
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: contentUri,
    type: 'application/vnd.android.package-archive',
    // FLAG_GRANT_READ_URI_PERMISSION so the installer can read the cached APK.
    flags: 1,
  });
}

/**
 * Download the latest signed APK and open the system installer.
 * Resolves with `installer` when Android's installer was opened, or `store`
 * when there was nothing to download and the release page was opened instead.
 */
export async function downloadAndInstallUpdate(onProgress?: UpdateProgress): Promise<'installer' | 'store'> {
  await checkPlayUpdate();
  if (Platform.OS !== 'android' || !cached?.hasUpdate || !cached.apkUrl) {
    await startPlayUpdate();
    return 'store';
  }
  await installApk(await downloadUpdateApk(onProgress));
  return 'installer';
}
