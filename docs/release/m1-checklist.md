# M1 foundation checklist

- [x] Establish independent repository identity and product scope
- [x] Add root workspace and strict TypeScript configuration
- [x] Add Android/iOS Expo application shell
- [x] Add independent browser application shell
- [x] Add shared domain contract package
- [x] Add initial architecture and threat-model documents
- [x] Add security, contribution, and agent guidance
- [x] Add project license and third-party notice policy
- [x] Generate and commit pnpm lockfile
- [x] Run dependency/license inventory against resolved package versions
- [x] Run dependency vulnerability audit and remediate both Moderate minimatch advisories
- [x] Verify no un-ignored advisories across all severity levels (`pnpm audit --audit-level=low` exit 0; two `image-size@1.2.1` build-time advisories explicitly ignored with rationale, see `docs/release/release-readiness.md`)
- [x] Archive dependency license report in GitHub Actions
- [x] Manually inspect special-license package files and bundled asset notices (incl. CFMobile-derived pps/mobile, upstream MIT, asset provenance)
- [x] Generate and review a release SBOM (CycloneDX 1.6, 1259 components, 100% license coverage, schema-validated)
- [x] Run mobile TypeScript check
- [x] Export Android JavaScript bundle
- [x] Run native Android `assembleDebug` — **observed green** in manual `native-build.yml` run [47423857720](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47423857720) (`fc6bb87`); unsigned debug APK uploaded
- [ ] Run Android installation smoke test (`adb install` + launch) — **not run: no Android SDK, adb, emulator, or device on this host**
- [x] Run signed Android release build (`assembleRelease` + `bundleRelease`) — **observed green** in `release.yml` run [47429551910](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47429551910); APK+AAB signed with the production keystore, certificates matched, tag `v0.1.0` and [GitHub Release](https://github.com/habibbrox2/CloudflarePilot/releases/tag/v0.1.0) published
- [x] Run Web typecheck and production build
- [x] Run browser smoke test (Playwright smoke; pps/web, 18 passed)
- [x] Add CI workflow with no automatic production deployment
- [x] Execute CI and resolve reported failures
- [x] Validate accessibility and responsive layouts (Playwright + axe WCAG 2.1 AA + responsive viewports for pps/web, 18 passed; mobile source-level review, see ccessibility-review.md. Native device checks not run)
- [ ] Run iOS build validation — **blocked: Windows host, no macOS/Xcode; not passed**
- [x] Review app identifiers and store metadata before release (see pp-identifier-and-store-metadata.md; store listing, signing, privacy policy, and native-manifest verification remain pre-release requirements)

Latest successful validation: [CI Run #47150781957](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47150781957) (PR #1, migration/cfmobile-baseline-clean; Typecheck and build + Web smoke, accessibility, and responsive green).
Latest native validation: [Native build run #47423857720](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47423857720) (Android `assembleDebug` green, unsigned debug APK).
Latest production release: [release run #47429551910](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47429551910) — signed APK + AAB, tag `v0.1.0`, [GitHub Release](https://github.com/habibbrox2/CloudflarePilot/releases/tag/v0.1.0). Device install/launch smoke test still not run.
License inventory: [Dependency audit report](../licensing/dependency-audit-2026-12-03.md).
Special-license review: [License review](../licensing/license-review-2026-12-03.md).
Release SBOM: [CycloneDX SBOM](../sbom/cloudflarepilot-0.1.0.cdx.json).

App-identifier & store-metadata review: [app-identifier-and-store-metadata.md](app-identifier-and-store-metadata.md).
Accessibility & responsive review: [accessibility-review.md](accessibility-review.md).
Release readiness: [release-readiness.md](release-readiness.md).
Upstream CFMobile migration: [docs/licensing/upstream-cfmobile.md](../licensing/upstream-cfmobile.md).
