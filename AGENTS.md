# 9cr repository working rules

## Product architecture and migration status

9cr is moving toward a standalone native Android application written in Kotlin with Jetpack Compose.

**Current baseline (do not misrepresent):**
- The production website is a SvelteKit application at the repository root: `src/`, `static/`, root Node configuration and package files.
- The current Android application is a Kotlin Activity hosting the deployed website in a hardened WebView. It also exposes an origin-restricted native bridge for Android Material You colors.
- The current Android app is therefore not yet a standalone native reader. The WebView remains a production dependency until native feature parity and cutover are verified.
- Backend functionality currently includes Supabase integration, Edge Functions and database migrations.
- `shared/` contains platform-neutral JSON contracts and design tokens. Keep platform-specific UI and persistence inside their platform modules.

**Target architecture:**
- `android/`: standalone Kotlin + Jetpack Compose application, with native navigation, UI, EPUB reading, local persistence and platform integrations.
- `archive/web-legacy/`: complete preserved SvelteKit website source, assets and web build configuration after the native cutover has been validated. The archive must remain understandable and buildable where practical.
- `shared/`: versioned contracts and genuinely platform-neutral definitions only.
- `supabase/`: backend migrations and Edge Functions, with native clients using least-privilege access.
- `docs/`: architecture, feature parity, migration, testing and release records.
- `scripts/`: repeatable repository checks and migration safeguards.

Do not move the live website source or static assets yet. The current Android release loads `https://9cr.pages.dev`; moving the website requires coordinated Cloudflare Pages, CI, asset-path and rollback validation. The eventual archive move is explicitly requested, but it must happen only after native Android no longer depends on the website.

## Native Android implementation rules

- Use Kotlin and Jetpack Compose for Android UI; use AndroidX and Material 3 APIs compatible with the configured SDK and minimum Android version.
- Do not use a remote website, WebView, or embedded browser as the primary UI in the final native application.
- Keep UI, domain logic, data access, EPUB parsing/rendering, and persistence in separate modules or clearly bounded packages.
- Preserve reader functionality: EPUB import/opening, navigation, reading position, typography, themes, RTL, search, bookmarks, highlights and notes. Do not mark a capability complete until implemented and tested.
- Use platform storage for local books and reading state. Define backup/export and migration behavior before changing persisted formats.
- Integrate Supabase only for features that need it. Keep secrets server-side; never embed service-role credentials in the APK.
- Use original 9cr design and assets. Follow the calm, polished, Morphe-inspired direction without copying Morphe source code, branding or proprietary artwork.
- Respect accessibility, reduced motion, dynamic text sizes, contrast, system bars, lifecycle and RTL scripts.

## Preserving the legacy website

- Treat the current website as a production application until the native cutover is complete.
- Preserve all tracked website source, assets, EPUB files, styles, background effects, configuration and deployment behavior.
- A move into `archive/web-legacy/` must preserve the complete source and build inputs; do not selectively copy only visible pages.
- Update Cloudflare Pages build/root settings, CI paths, scripts and documentation in the same reviewed cutover plan.
- Do not delete the archive after cutover. Preserve Git history and provide a clear restoration procedure.

## Safe implementation and review

- Work on feature branches and open reviewable pull requests. Never push feature work directly to `main`.
- Prefer small, independently buildable migration stages. Do not combine unrelated design changes with architecture moves.
- Keep a known-good baseline and record the base commit, changed paths, test results and rollback instructions.
- Never claim a build, emulator, physical-device test or deployment succeeded unless its result is visible in CI or was actually run.
- If a check fails, inspect logs, distinguish regressions from baseline failures, fix only within scope and rerun.
- If a migration would risk production data, user books, saved progress, authentication or deployment, stop and document the blocker rather than guessing.
- Do not merge or publish a production release without explicit owner approval.

## Required checks

### Website baseline while it remains active

```sh
npm ci
npm run check
npm run build
```

### Repository contracts

```sh
python scripts/check_architecture.py
python scripts/validate_catalog.py
```

### Android

```sh
gradle -p android testDebugUnitTest assembleDebug
```

Add native unit, UI and instrumentation tests alongside each feature. Manual verification must include a narrow phone, RTL content, process recreation, offline behavior and at least one physical device when available. Clearly disclose any tests that could not be run.
