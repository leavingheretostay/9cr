# 9cr architecture

## Current baseline

The Android launcher is a native Kotlin + Jetpack Compose shell with Home, Library and Settings destinations. `LegacyWebActivity` remains a temporary compatibility route for web experiences that do not yet have native equivalents. The native library, EPUB engine, persistent reading state and full feature parity are not complete.

The SvelteKit website source remains at the repository root in `src/` and `static/`; it is preserved while native migration proceeds. The website is currently in maintenance mode. Do not move the web project or alter Cloudflare deployment settings in this architecture-only change.

## Android source layout

```text
android/app/src/
└── main/java/dev/pages/cr9/reader/
    ├── data/{local,remote,repository}/
    ├── domain/{model,usecase}/
    ├── di/
    └── ui/
        ├── components/
        ├── model/
        ├── screen/{home,library,reader,settings,sources}/
        ├── viewmodel/
        └── theme/
```

This organisation stays within the existing Android application module. It establishes package boundaries without prematurely introducing Gradle modules or dependency complexity. Scaffold files are placeholders, not implemented product features.

## Layer responsibilities

- **Presentation:** Compose screens, navigation and reusable components.
- **ViewModels:** screen state, actions and lifecycle-aware state collection.
- **Domain:** platform-independent models and use cases.
- **Data:** repository contracts, local data sources and remote services.
- **Persistence:** preferences, library metadata, reading progress, bookmarks and annotations.
- **EPUB engine:** isolated parsing, resource resolution, pagination, search and navigation.
- **Dependency injection:** explicit construction and binding of data/repository dependencies.

Composables must not directly own network requests, EPUB parsing or persistence migrations.

## Settings structure

Settings is separated into a root page, subpage navigation, search, appearance, reader, library, accessibility and shared settings components. Colour selection is isolated into dialog, canvas and preset files. Sources management has its own page, card and add-source panel. Each area can be implemented and tested independently.

## Design system

Use Material 3 / Material You as the native foundation. Define 9cr semantic colours, typography, spacing, shapes, elevation and motion centrally. Support dynamic wallpaper colours where available and stable light/dark fallbacks. Keep app-specific appearance preferences separate from system theme state.

## Source header policy

Original 9cr-authored source files carry the standard 9cr copyright header. Use the appropriate syntax for each language. Preserve third-party, generated, vendored and archived source notices; do not replace another author's legal notice with a 9cr claim. The root README contains the project's design/architecture acknowledgement.

## Web migration boundary

1. Keep root `src/`, `static/`, package files and deployment inputs intact while native features are built.
2. Verify native parity for required Android experiences.
3. Move the complete web app and build inputs into `web/legacy/` in a separate migration PR.
4. Build the independent Android-download landing page under `web/landing/`.
5. Update Cloudflare Pages, CI, scripts, paths and documentation together.
6. Verify both the archived web build and a native Android build that no longer depends on the deployed website.
7. Keep rollback instructions and the legacy archive permanently.

## Security

- Never place Supabase service-role keys or server-only secrets in Android resources, BuildConfig or the APK.
- Treat imported EPUBs as untrusted archives; validate paths, entry sizes and parsing limits.
- Keep data access behind repositories and least-privilege policies.
- Do not upload book contents or reading history without explicit user consent.

## Verification

A successful compile is necessary but not sufficient for feature parity. Add unit/UI tests for navigation, reader pagination, bookmarks, import/export, accessibility, RTL, process recreation, offline behaviour and migration of existing reading state.
