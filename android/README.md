# 9cr Android

## Current status

The current Android baseline is a Kotlin Activity hosting the deployed 9cr website in a hardened WebView. An origin-restricted bridge supplies Android Material You color roles and synchronizes system bars.

This is a transitional implementation, **not the final native app**. The native migration is tracked in [Native Android migration](../docs/NATIVE-ANDROID-MIGRATION.md). Until the migration and release gates are complete, the WebView remains necessary for the current production Android experience.

## Target

The target Android application is a standalone Kotlin + Jetpack Compose application. Its primary screens, navigation, settings, library and EPUB reader must be native. It must not load the remote website as its primary UI.

The intended package boundaries are:

- `app` — application entry point, navigation and dependency wiring.
- `core/designsystem` — 9cr Material 3 theme, color roles, typography, shapes and reusable components.
- `core/data` — repositories and data sources.
- `core/datastore` — preferences and reading progress persistence.
- `feature/home` — native home and discovery.
- `feature/library` — local and catalogue book management.
- `feature/reader` — EPUB reading, pagination, settings, bookmarks, highlights and notes.
- `feature/settings` — appearance, reader and app preferences.
- Additional feature modules are introduced only when their requirements and ownership are clear.

This is the target organization, not a claim that these modules already exist.

## Current build requirements

- JDK 17 or newer
- Android SDK 35
- Gradle 8.9
- Kotlin 2.0.21
- Android Gradle Plugin 8.7.3

Build the current baseline with:

```sh
gradle -p android testDebugUnitTest assembleDebug
```

The current release build loads `https://9cr.pages.dev`; debug builds may use the configured preview origin. Do not remove those origins or change release loading until the native implementation is complete and the cutover is explicitly approved.

## Native acceptance gates

A native screen is not considered complete merely because it renders. Each feature needs:
1. A defined behavior and acceptance checklist.
2. Loading, empty, error and offline states where relevant.
3. Persistence and process-recreation behavior where applicable.
4. Accessibility, dynamic text, RTL and reduced-motion coverage.
5. Unit/UI tests and a successful Android build.
6. A documented migration path for data previously stored by the website.

See [Architecture](../docs/ARCHITECTURE.md) and [Native Android migration](../docs/NATIVE-ANDROID-MIGRATION.md).
