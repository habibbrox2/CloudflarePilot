import { PREMIUM_SKU, isBillingAvailable, isPremium, usePremium } from '@/services/premium';
import * as adReward from '@/services/ad-reward';

describe('ad-free build', () => {
  it('has no rewarded ad unit and no daily allowance', () => {
    expect(adReward.REWARDED_AD_UNIT_ID).toBe('');
    expect(adReward.DAILY_CAP).toBe(0);
    expect(adReward.viewsLeftToday()).toBe(0);
  });

  it('cannot grant a pass locally', () => {
    adReward.grantPass('stream');
    expect(adReward.isUnlocked('stream')).toBe(false);
    expect(adReward.passExpiresAt('stream')).toBeNull();
    expect(adReward.passHoursLeft('stream')).toBe(0);
  });

  it('reports every feature as locked', () => {
    expect(adReward.useUnlockedMap(['stream', 'images'])).toEqual({
      stream: false,
      images: false,
    });
  });

  it('discards stored pass blobs from earlier builds', async () => {
    await adReward.initAdReward();
    adReward.grantPass('stream');
    expect(adReward.isUnlocked('stream')).toBe(false);
  });
});

describe('entitlements', () => {
  it('ships unlocked with billing unavailable', () => {
    expect(isPremium()).toBe(true);
    expect(usePremium()).toBe(true);
    expect(isBillingAvailable()).toBe(false);
    expect(PREMIUM_SKU).toBe('cloudflarepilot_premium');
  });

  it('refuses purchases because no store product exists', async () => {
    const premium = require('@/services/premium');
    await expect(premium.purchasePremium()).rejects.toThrow('billing-unavailable');
    await expect(premium.getPremiumPrice()).resolves.toBeNull();
    await expect(premium.restorePremium()).resolves.toBe(false);
  });
});
