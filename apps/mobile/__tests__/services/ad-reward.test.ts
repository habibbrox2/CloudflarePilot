import { PREMIUM_SKU, isBillingAvailable, isPremium, usePremium } from '@/services/premium';
import * as adReward from '@/services/ad-reward';

describe('ad-free, unlocked build', () => {
  it('has no rewarded ad unit and no daily allowance', () => {
    expect(adReward.REWARDED_AD_UNIT_ID).toBe('');
    expect(adReward.DAILY_CAP).toBe(0);
    expect(adReward.viewsLeftToday()).toBe(0);
  });

  it('keeps every feature unlocked without a pass', () => {
    expect(adReward.isUnlocked('stream')).toBe(true);
    expect(adReward.useUnlocked('stream')).toBe(true);
    expect(adReward.passExpiresAt('stream')).toBeNull();
    expect(adReward.passHoursLeft('stream')).toBe(0);
  });

  it('reports every feature as unlocked', () => {
    expect(adReward.useUnlockedMap(['stream', 'images'])).toEqual({
      stream: true,
      images: true,
    });
  });

  it('stays unlocked after init', async () => {
    await adReward.initAdReward();
    adReward.grantPass('stream');
    expect(adReward.isUnlocked('stream')).toBe(true);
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
