const mockCheckForUpdate = jest.fn();
const mockDownloadAsync = jest.fn();
const mockGetContentUriAsync = jest.fn();
const mockStartActivityAsync = jest.fn();

jest.mock('@/services/version-check', () => ({
  checkForUpdate: () => mockCheckForUpdate(),
}));

jest.mock('expo-file-system/legacy', () => ({
  cacheDirectory: 'file:///cache/',
  deleteAsync: jest.fn().mockResolvedValue(undefined),
  getInfoAsync: jest.fn().mockResolvedValue({ exists: true, size: 1234 }),
  getContentUriAsync: (...args: unknown[]) => mockGetContentUriAsync(...args),
  createDownloadResumable: jest.fn(() => ({ downloadAsync: () => mockDownloadAsync() })),
}));

jest.mock('expo-intent-launcher', () => ({
  startActivityAsync: (...args: unknown[]) => mockStartActivityAsync(...args),
}));



function load() {
  jest.resetModules();
  return require('@/services/play-update') as typeof import('@/services/play-update');
}

const release = {
  current: '0.1.5', latest: '0.1.6', hasUpdate: true,
  releaseUrl: 'https://github.com/habibbrox2/CloudflarePilot/releases/tag/v0.1.6',
  releaseNotes: '', publishedAt: '',
  apkUrl: 'https://github.com/habibbrox2/CloudflarePilot/releases/download/v0.1.6/app-release.apk',
  checksumUrl: 'https://github.com/habibbrox2/CloudflarePilot/releases/download/v0.1.6/app-release.apk.sha256',
};

beforeEach(() => {
  jest.clearAllMocks();
  mockCheckForUpdate.mockResolvedValue(null);
  mockDownloadAsync.mockResolvedValue({ uri: 'file:///cache/cloudflarepilot-0.1.6.apk' });
  mockGetContentUriAsync.mockResolvedValue('content://installer/apk');
  mockStartActivityAsync.mockResolvedValue({ resultCode: 0 });
});

describe('update availability', () => {
  it('reports an update from the latest release', async () => {
    mockCheckForUpdate.mockResolvedValue(release);
    const updates = load();
    expect(await updates.hasPlayUpdate()).toBe(true);
    // A second call reuses the same in-flight/completed check.
    expect(await updates.hasPlayUpdate()).toBe(true);
    expect(mockCheckForUpdate).toHaveBeenCalledTimes(1);
  });

  it('stays quiet when the current version is latest', async () => {
    mockCheckForUpdate.mockResolvedValue({ ...release, latest: '0.1.5', hasUpdate: false });
    expect(await load().hasPlayUpdate()).toBe(false);
  });

  it('opens the release URL when there is nothing to download', async () => {
    mockCheckForUpdate.mockResolvedValue({ ...release, apkUrl: '' });
    const updates = load();
    const Linking = require('react-native').Linking;
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await updates.downloadAndInstallUpdate();
    expect(open).toHaveBeenCalledWith(release.releaseUrl);
  });

  it('downloads the signed APK to a content URI', async () => {
    mockCheckForUpdate.mockResolvedValue(release);
    const updates = load();
    const uri = await updates.downloadUpdateApk();

    expect(uri).toBe('content://installer/apk');
    expect(mockDownloadAsync).toHaveBeenCalled();
    expect(mockGetContentUriAsync).toHaveBeenCalledWith('file:///cache/cloudflarepilot-0.1.6.apk');
  });

  it('hands the APK to the Android package installer', async () => {
    const updates = load();
    await updates.installApk('content://installer/apk');
    expect(mockStartActivityAsync).toHaveBeenCalledWith('android.intent.action.VIEW', {
      data: 'content://installer/apk',
      type: 'application/vnd.android.package-archive',
      flags: 1,
    });
  });
});
