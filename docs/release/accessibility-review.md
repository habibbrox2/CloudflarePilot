# Accessibility review

M1 requires accessibility and responsive validation. This document records what
is automated, what has been reviewed manually, and what remains outstanding.

## Web app (`apps/web`)

### Automated — executed and observed on this host

Playwright + `@axe-core/playwright` against the production static build
(`vite preview`):

```sh
pnpm --filter @cloudflarepilot/web exec playwright test
```

Observed result: **18 passed** (2 projects × 9 checks).

- **Smoke**: title, `<main>`, `<h1>`, named region, no console/page errors,
  no positive `tabindex`, no request to third-party origins.
- **Accessibility (axe-core)**: no `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`
  violations, in light and forced-dark scheme.
- **Responsive**: no horizontal overflow and no layout loss at
  320×568, 390×844, 768×1024, 1280×800, 1920×1080; content remains visible at
  the smallest viewport.

CI job `web-a11y` re-runs these checks. Automated axe scans are a **floor**, not
a proof of conformance; keyboard and screen-reader review is still required.

### Structure

`apps/web/src/main.tsx` emits `<html lang="en">`, one `<main>`, a single
`<h1>`, `aria-label` on the capabilities region, `aria-hidden` on decorative
dots, no skipped heading levels, no images. `style.css` uses
`prefers-reduced-motion`, `min-width: 320px`, `box-sizing: border-box`,
`clamp()` for headings, and `color-scheme: dark` with AA contrast.

### Known gaps (web)

- The landing page has **no interactive elements**; keyboard navigation has
  nothing to reach. Acceptable today; any added control must be a native
  `<a>`/`<button>` with an accessible name.
- No `skip-link` (not needed with no preceding interactive content).
- No automated screen-reader testing.

## Mobile app (`apps/mobile`, React Native + Expo Router)

### What exists in source

- Accessible labels / roles / states throughout: `accessibilityRole`,
  `accessibilityLabel`, `accessibilityState`, `hitSlop`, `testID`-free
  labelling on buttons, `EmptyState`, `SectionHeader`, `Badge`, `ListRow`.
- `apps/mobile/__tests__` covers behaviour; lint has 0 errors.
- Theme system with light/dark (`useTheme`, `ThemeMode`) and a contrast-safe
  palette; `Colors` tokens; `userInterfaceStyle: automatic`.
- `docs/architecture/overview.md` and upstream `store/` design notes retained in
  git history.

### Known gaps (mobile)

- **No automated accessibility scan runs against the mobile app.** The M1
  requirement "accessibility/responsive validation" is satisfied for `apps/web`
  and **source-level review** for `apps/mobile`, not a device test.
- **Native Android/iOS accessibility services (TalkBack, VoiceOver, Dynamic
  Type, font scaling, display zoom, reduced motion on device) could not be
  exercised** — native builds are environment-blocked on this host.
- Android native build is not available here; responsive behaviour on real
  device sizes is unverified on device.
- A real accessibility review (keyboard, screen reader, contrast measurement on
  rendered screens, `eslint-plugin-react-native-a11y`) is a **pre-release
  requirement**.

## Recommended pre-release checks (not run)

- Add `eslint-plugin-react-native-a11y` for `apps/mobile`.
- Run axe on the Expo web export (`expo export --platform web`) with Playwright.
- Run TalkBack/VoiceOver smoke passes on one small phone and one tablet.
- Verify 200 % font scale, RTL, high-contrast, and `prefers-reduced-motion`.
