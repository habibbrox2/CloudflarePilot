const mockCheckForUpdate = jest.fn();

jest.mock('@/services/version-check', () => ({
  checkForUpdate: () => mockCheckForUpdate(),
}));

function load() {
  jest.resetModules();
  return require('@/services/play-update') as typeof import('@/services/play-update');
}

beforeEach(() => {
  jest.clearAllMocks();
  mockCheckForUpdate.mockResolvedValue(null);
});

describe('update availability', () => {
  it('reports an update from the latest release', async () => {
    mockCheckForUpdate.mockResolvedValue({
      current: '0.1.3', latest: '0.1.4', hasUpdate: true,
      releaseUrl: 'https://github.com/habibbrox2/CloudflarePilot/releases/tag/v0.1.4',
      releaseNotes: '', publishedAt: '',
    });
    const updates = load();
    expect(await updates.hasPlayUpdate()).toBe(true);
    // A second call reuses the same in-flight/completed check.
    expect(await updates.hasPlayUpdate()).toBe(true);
    expect(mockCheckForUpdate).toHaveBeenCalledTimes(1);
  });

  it('stays quiet when the current version is latest', async () => {
    mockCheckForUpdate.mockResolvedValue({
      current: '0.1.3', latest: '0.1.3', hasUpdate: false,
      releaseUrl: '', releaseNotes: '', publishedAt: '',
    });
    expect(await load().hasPlayUpdate()).toBe(false);
  });

  it('opens the release URL without an in-app update SDK', async () => {
    mockCheckForUpdate.mockResolvedValue({
      current: '0.1.3', latest: '0.1.4', hasUpdate: true,
      releaseUrl: 'https://github.com/habibbrox2/CloudflarePilot/releases/tag/v0.1.4',
      releaseNotes: '', publishedAt: '',
    });
    const updates = load();
    const Linking = require('react-native').Linking;
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await updates.checkPlayUpdate();
    await updates.startPlayUpdate();
    expect(open).toHaveBeenCalledWith('https://github.com/habibbrox2/CloudflarePilot/releases/tag/v0.1.4');
  });
});
