/**
 * CloudflarePilot ships ad-free, so the "watch an ad to unlock" button has
 * nothing to offer and renders nothing. The upstream implementation used
 * AdMob's rewarded format; reintroducing it needs an AdMob account, a
 * verification backend, and a privacy-policy update.
 */
export function RewardedButton(_props: { feature: string; onEarned?: () => void }) {
  return null;
}
