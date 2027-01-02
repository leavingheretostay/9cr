# 9cr Android

## Current implementation

The launcher now opens a native Kotlin + Jetpack Compose foundation with Home, Library and Settings destinations. The earlier website-hosting implementation has been preserved in `LegacyWebActivity` as a temporary compatibility route for features that do not yet have native replacements.

The Compose screens are a migration foundation, not a claim of complete feature parity. The native bookshelf, EPUB engine, reading-state persistence, appearance controls and remaining retained features are still to be implemented and tested.

## Native architecture

Keep Android code organized by responsibility as the application grows:

- `app` — application entry point, navigation and dependency wiring.
- `ui/theme` — native 9cr Material 3 theme, color roles, typography and shapes.
- `core/data` — repositories and data sources.
- `core/datastore` — preferences and reading progress persistence.
- `feature/home` — native home and discovery.
- `feature/library` — local and catalogue book management.
- `feature/reader` — EPUB reading, pagination, settings, bookmarks, highlights and notes.
- `feature/settings` — appearance, reader and app preferences.

Introduce packages or Gradle modules when there is working functionality to own; do not create empty modules only to imitate a folder diagram.

## Compatibility route

`LegacyWebActivity` temporarily opens the existing deployed website. It is not the launcher or the target architecture. Keep it until the native replacements have passed their feature acceptance checks and the owner approves the final cutover.

The web source, assets and build configuration are now preserved under `../web-archived/`. Do not delete or rewrite that archive until:
1. The native app no longer depends on the deployed website for required features.
2. EPUB import, reading, progress, bookmarks, annotations and RTL behavior have been verified.
3. The website archive and download landing page build from their intended locations.
4. Cloudflare Pages, CI and rollback procedures have been tested together.

## Build requirements

- JDK 17 or newer
- Android SDK 35
- Gradle 8.9
- Kotlin 2.0.21
- Android Gradle Plugin 8.7.3

Build and test:

```sh
gradle -p android testDebugUnitTest assembleDebug
```

## Native acceptance gates

A native screen is not considered complete merely because it renders. Each feature needs:
1. Defined behavior and an acceptance checklist.
2. Loading, empty, error and offline states where relevant.
3. Persistence and process-recreation behavior where applicable.
4. Accessibility, dynamic text, RTL and reduced-motion coverage.
5. Unit/UI tests and a successful Android build.
6. A documented migration path for data previously stored by the website.

See [Architecture](../docs/ARCHITECTURE.md) and [Native Android migration](../docs/NATIVE-ANDROID-MIGRATION.md).
