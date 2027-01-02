# 9cr repository working rules

## Product architecture and migration status

9cr is transitioning to a standalone native Android application written in Kotlin with Jetpack Compose.

**Current baseline (do not misrepresent):**
- The complete SvelteKit website, static assets and web build configuration are preserved under `web-archived/`. The repository root contains a small npm wrapper that forwards web checks and builds to the archive.
- The Android launcher now opens a native Compose foundation with Home, Library and Settings destinations.
- `LegacyWebActivity` preserves access to the current deployed website for features that do not yet have native replacements. It is a temporary compatibility route, not the target architecture.
- The native bookshelf, EPUB engine, local reading-state persistence, and full retained-feature parity are not complete.
- Backend functionality includes Supabase integration, Edge Functions and database migrations.
- `shared/` contains platform-neutral JSON contracts and design tokens. Keep platform-specific UI and persistence inside their platform modules.

**Target architecture:**
- `android/`: standalone Kotlin + Jetpack Compose application, with native navigation, UI, EPUB reading, local persistence and platform integrations.
- `web-archived/`: complete preserved SvelteKit website source, assets and build configuration.
- A future lightweight public download page for the Android application, kept separate from the legacy archive.
- `shared/`: versioned contracts and genuinely platform-neutral definitions only.
- `supabase/`: backend migrations and Edge Functions, with native clients using least-privilege access.
- `docs/`: architecture, feature parity, migration, testing and release records.
- `scripts/`: repeatable repository checks and migration safeguards.

The complete web source and assets have been moved to `web-archived/` as a preservation step. The current compatibility activity still loads `https://9cr.pages.dev`, so the archive move does not mean the Android app is standalone. Root npm wrappers and CI forward checks/builds to the archive; validate Cloudflare preview output and rollback before merging.

## Native Android implementation rules

- Use Kotlin and Jetpack Compose for Android UI; use AndroidX and Material 3 APIs compatible with the configured SDK and minimum Android version.
- Do not use a remote website, WebView, or embedded browser as the primary UI in the final native application.
- Keep UI, domain logic, data access, EPUB parsing/rendering, and persistence in separate modules or clearly bounded packages.
- Preserve reader functionality: EPUB import/opening, navigation, reading position, typography, themes, RTL, search, bookmarks, highlights and notes. Do not mark a capability complete until implemented and tested.
- Use platform storage for local books and reading state. Define backup/export and migration behavior before changing persisted formats.
- Integrate Supabase only for features that need it. Keep secrets server-side; never embed service-role credentials in the APK.
- Use original 9cr design and assets for native implementation.
- Respect accessibility, reduced motion, dynamic text sizes, contrast, system bars, lifecycle and RTL scripts.

## Preserving the legacy website

- Treat the current website as a production application until the native cutover is complete.
- Preserve all tracked website source, assets, EPUB files, styles, background effects, configuration and deployment behavior.
- The `web-archived/` directory must preserve the complete source and build inputs; do not selectively copy only visible pages.
- Keep the new download landing page separate under `web/landing/`.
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

### Archived website validation

```sh
npm --prefix web-archived ci
npm --prefix web-archived run check
npm --prefix web-archived run build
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
