# 9cr architecture

## 1. Current implementation

This section records the checked repository baseline, not the intended end state.

### Website

The production SvelteKit application currently lives at the repository root:
- `src/` — Svelte routes, components, styles, background engine and browser-side utilities.
- `static/` — images, fonts, music, sounds, EPUB files and catalogue data.
- Root `package.json`, lockfile, Svelte/Vite/TypeScript configuration and `scripts/build.mjs` — web build inputs.
- `src/routes/api/` — SvelteKit server endpoints.
- `supabase/` — database migrations and Edge Functions.

The website includes the home experience, Fragments/community interactions, music, Bookshelf and EPUB reader, artwork, Museum/community collections, appearance settings and seasonal/ambient effects.

### Android

The current Android project is a single-Activity Kotlin app. `MainActivity.kt` creates a WebView, loads the production website (or a configured preview origin in debug), and exposes an origin-restricted bridge for Material You palette retrieval and system-bar colors. Compose Material 3 is currently used for dynamic color APIs; the app's primary UI is still the website.

### Shared and automation

- `shared/contracts/book.schema.json` and `reading-progress.schema.json` define JSON contracts.
- `shared/design/design-tokens.json` contains shared design tokens.
- `scripts/check_architecture.py` guards required repository paths.
- `scripts/validate_catalog.py` checks the EPUB catalogue and referenced files.
- `.github/workflows/validate.yml` checks the web app and shared contracts.
- `.github/workflows/android-test.yml` builds and tests the Android baseline.

## 2. Target implementation

```text
9cr/
├── android/                 # Standalone Kotlin + Jetpack Compose app
│   ├── app/                 # Application, navigation and dependency wiring
│   ├── core/
│   │   ├── designsystem/    # Native 9cr Material 3 design system
│   │   ├── data/            # Repositories and data sources
│   │   └── datastore/       # Preferences and reading state
│   └── feature/
│       ├── home/
│       ├── library/
│       ├── reader/
│       └── settings/
├── archive/
│   └── web-legacy/          # Preserved website source and build inputs
├── docs/
├── shared/
├── scripts/
└── supabase/
```

The tree above is a destination design. Do not create empty modules simply to make the tree look complete; add them when a working feature is ready.

## 3. Native boundaries

- **Presentation:** Compose screens, navigation and reusable components.
- **Domain:** reader/library use cases and platform-independent rules.
- **Data:** repositories, local sources and remote Supabase sources.
- **Persistence:** app preferences, reading progress, bookmarks and annotations.
- **EPUB engine:** parsing, resource resolution, text layout, pagination and search, isolated behind a testable interface.
- **Backend:** Supabase auth and data access with least-privilege keys; privileged operations remain server-side.

The UI must not directly own network calls, EPUB parsing or storage migrations.

## 4. Design system

Use Material 3 / Material You as the native foundation. Define 9cr-specific semantic color roles, typography, spacing, shapes, elevation and motion centrally. Support dynamic wallpaper colors where available, plus stable light/dark fallbacks. Preserve a calm, restrained visual character and the interaction quality that inspired the Morphe reference work, using original 9cr code and assets.

## 5. Archive and deployment boundary

The current Android release depends on the live website. Therefore:
1. Keep root `src/`, `static/` and web build configuration in place while native features are built.
2. Establish and test native parity for required Android features.
3. Move the complete web application and its build inputs into `archive/web-legacy/` in a dedicated, reviewable change.
4. Update Cloudflare Pages root/build settings, CI, scripts, relative paths and documentation together. Keep the web deployment available if the owner still wants the website online.
5. Verify a clean web build from the archive location and a native Android build that has no remote website dependency.
6. Keep the archive and rollback instructions permanently.

Do not call the web source "unused" while a production build or Android release still depends on it.

## 6. Data and security

- Do not put Supabase service-role keys or server-only secrets in Android resources, BuildConfig, source control or the APK.
- Define explicit ownership for local books, reading progress, preferences, bookmarks and annotations.
- Treat imported EPUB files as untrusted input; validate archive entries, sizes, paths and parsing limits.
- Plan data export and migration before retiring browser localStorage state.
- Avoid uploading book contents or reading history unless the user explicitly opts in.

## 7. Verification

The current repository checks are documented in the root README and `AGENTS.md`. The native migration adds feature-specific unit/UI tests, EPUB fixtures, RTL and accessibility tests, process recreation and offline tests. A green compile alone is not feature parity.
