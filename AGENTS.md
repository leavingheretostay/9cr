# 9CR repository working rules

## Product and architecture
- 9CR is one product with separate web and native Android experiences.
- Preserve the existing SvelteKit website at the repository root. Do not rewrite it in Kotlin or move it into `web/` during unrelated work.
- Build Android natively with Kotlin and Jetpack Compose. Do not use a remote website URL as the native app's primary UI.
- Keep cross-platform contracts and design tokens in `shared/`; platform-specific UI and persistence stay in their applications.
- Keep automation and repository checks in `scripts/`.
- The old `mobile/` and Capacitor files are transitional compatibility paths. Do not delete or repoint them until native feature parity and owner approval.

## Visual direction
- Aim for the calm, polished, minimal dark interface and smooth transitions the owner associates with Morphe.
- Use original 9CR layouts, colours and assets. Do not copy Morphe source code, branding or proprietary artwork.
- Respect reduced motion, system bars, accessibility contrast, dynamic text sizes and RTL reading.

## Safe implementation
- Work on feature branches and open draft PRs. Never push feature work directly to `main`.
- Preserve the existing web reader, catalogue, routes, settings and visual effects unless explicitly asked otherwise.
- Make small, reversible changes. Do not combine web workspace relocation with native feature development.
- Never claim a build, emulator, physical-device test or deployment succeeded unless its result is visible in CI or actually run.
- If a check fails, inspect logs, distinguish regressions from baseline failures, fix only within scope and rerun. If blocked or uncertain, stop and report the exact blocker.
- Do not merge or publish a production release without explicit owner approval.

## Required checks
- Web: `npm ci`, `npm run check`, `npm run build`.
- Contracts: `python scripts/check_architecture.py`, `python scripts/validate_catalog.py`.
- Android: `gradle -p android testDebugUnitTest assembleDebug` or generated wrapper equivalent.
