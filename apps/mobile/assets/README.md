# Asset provenance

CloudflarePilot's own artwork replaces upstream product identity. Every file in
this directory is recorded below with its origin and licence. No upstream
app icons, screenshots, store art, advertising IDs, or third-party media are
used, and no third-party font is vendored.

## Currently shipped

| File | Origin | Licence | Notes |
| --- | --- | --- | --- |
| `images/icon.png` | Original CloudflarePilot cloud+pilot mark generated for this repo (not a Cloudflare asset) | MIT (this repo) | Original brand art; not derived from Cloudflare trademarks |
| `images/android-icon-foreground.png` | Same original CloudflarePilot artwork | MIT (this repo) | Adaptive-icon foreground |
| `images/android-icon-background.png` | Same original CloudflarePilot artwork | MIT (this repo) | Adaptive-icon background |
| `images/android-icon-monochrome.png` | Same original CloudflarePilot artwork | MIT (this repo) | Themed (monochrome) adaptive-icon layer |
| `images/splash-icon.png` | Same original CloudflarePilot artwork | MIT (this repo) | Splash screen image |
| `images/favicon.png` | Same original CloudflarePilot artwork | MIT (this repo) | Web favicon |
| `images/onboarding-1.png` | `imtaqin/CFMobile`, rendered from `store/icon/illus.html` @ `d5d677233e61f6ea161d8c8b086ec51f1a209452` | MIT, © 2026 imtaqin | Generic UI illustration; no upstream branding, no text. Retains upstream copyright + permission notice (see `NOTICE`). |
| `images/onboarding-2.png` | Same as `onboarding-1.png` | MIT, © 2026 imtaqin | Analytics illustration |
| `images/onboarding-3.png` | Same as `onboarding-1.png` | MIT, © 2026 imtaqin | Security/performance illustration |
| `images/onboarding-4.png` | Same as `onboarding-1.png` | MIT, © 2026 imtaqin | AI-assistant illustration; only rendered when `expo.extra.aiBaseUrl` is set |
| `illustrations/illus-source.html` | `imtaqin/CFMobile`, `store/icon/illus.html` @ `d5d677233e61f6ea161d8c8b086ec51f1a209452`, unmodified | MIT, © 2026 imtaqin | Reproducible source for `onboarding-1.png` … `onboarding-4.png`. It references **Plus Jakarta Sans** from Google Fonts at render time; the font itself is not vendored. |

## Removed during rebrand

- Upstream app icon, adaptive-icon layers, splash art, and favicon (upstream
  product identity).
- `assets/video/generate-api-token.mp4`, `assets/video/get-global-api-key.mp4`
  (upstream screencasts; replaced by links to Cloudflare's official docs).
- All advertising, in-app-purchase, and store artwork tied to the upstream
  ads/billing flows.
