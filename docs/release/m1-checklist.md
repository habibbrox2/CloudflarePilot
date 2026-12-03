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
- [x] Verify zero remaining advisories across all severity levels
- [x] Archive dependency license report in GitHub Actions
- [ ] Manually inspect special-license package files and bundled asset notices
- [ ] Generate and review a release SBOM
- [x] Run mobile TypeScript check
- [x] Export Android JavaScript bundle
- [ ] Run native Android build and installation smoke test
- [x] Run Web typecheck and production build
- [ ] Run browser smoke test
- [x] Add CI workflow with no automatic production deployment
- [x] Execute CI and resolve reported failures
- [ ] Validate accessibility and responsive layouts
- [ ] Run iOS build validation
- [ ] Review app identifiers and store metadata before release

Latest successful validation: [CI Run #24](https://github.com/habibbrox2/CloudflarePilot/actions/runs/47103091647).
License inventory: [Dependency audit report](../licensing/dependency-audit-2026-12-03.md).
