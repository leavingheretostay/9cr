# 9cr

Not just about me anymore. Come in, press play, read, stay a while, and leave your footsteps.

**Website:** https://9cr.pages.dev

## Product direction

9cr is transitioning to a native Android application built with Kotlin and Jetpack Compose. The native app is the primary product direction. The existing web application is being preserved while its experiences are migrated and verified.

## Repository organisation

```text
9cr/
├── android/app/src/main/java/dev/pages/_9cr/reader/
│   ├── data/             # Local/remote data sources and repositories
│   ├── domain/           # Models and use cases
│   ├── di/               # Dependency wiring
│   └── ui/
│       ├── components/   # Shared Compose components
│       ├── model/        # UI presentation models
│       ├── screen/       # Home, Library, Reader, Settings and Sources
│       ├── viewmodel/    # Screen state and actions
│       └── theme/        # Native 9cr Material 3 design system
├── shared/               # Platform-neutral contracts and design tokens
├── supabase/             # Database migrations and Edge Functions
├── docs/                 # Architecture, standards and migration notes
├── scripts/              # Validation and build helpers
├── web-archived/         # Complete preserved SvelteKit website and assets
└── .github/              # CI and repository automation
```

The Android source is organised around data, domain, dependency-injection and presentation boundaries. Feature files are created as explicit scaffolds before implementation; a placeholder is not a completed feature.

## Android architecture

- **UI:** Jetpack Compose screens and reusable components.
- **ViewModels:** screen state, user actions and lifecycle-aware state.
- **Domain:** product models and use cases independent of Android UI.
- **Data:** repository contracts and local/remote data sources.
- **Persistence:** reading progress, bookmarks, appearance and app preferences.
- **EPUB reader:** an isolated engine for import, resource loading, pagination, navigation and search.
- **Backend:** Supabase integration behind repositories and least-privilege boundaries.

Do not put network, database or EPUB parsing logic directly in composables.

## Copyright and source headers

Original 9cr-authored source files use this header:

```kotlin
// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android application.
```

Use equivalent comment syntax for other source formats. Do not overwrite, remove or misrepresent original licence/provenance notices in third-party, generated, vendored or preserved legacy files. New files must be original 9cr implementations.

## Design and architecture acknowledgement

The repository organisation and selected design approaches were informed by studying the publicly available [Morphe Manager project](https://github.com/MorpheApp/morphe-manager). This acknowledges inspiration only, not affiliation or endorsement. 9cr's native implementation, product behaviour and branding are developed independently. Existing adapted legacy effect code retains its original upstream copyright and licence notices where required; those legal notices must not be removed. No upstream branding or assets are used as 9cr product branding.

## Current status

The native Android launcher, Compose shell and compatibility activity exist. Files under the feature/data/domain structure are architecture scaffolds; they do not claim that the corresponding feature has been implemented. The native library, full EPUB reader, settings migration and feature parity remain work in progress.

The existing SvelteKit website, static assets, EPUBs and build configuration are preserved under `web-archived/`. The repository-root package scripts forward build/check commands to that archived project; the native Android app is developed independently.

## Build and checks

```sh
gradle -p android testDebugUnitTest assembleDebug
npm ci
npm run check
npm run build
python scripts/check_architecture.py
python scripts/validate_catalog.py
```

## Contribution and release discipline

- Work on feature branches and use reviewable pull requests.
- Keep changes small, reversible and scoped to one feature or architectural concern.
- Add tests alongside implementation.
- Do not merge to `main` or publish a production release without owner approval.
