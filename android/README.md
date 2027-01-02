# 9cr Android

## Launcher behavior

The Android launcher opens the complete existing 9cr experience at `https://9cr.pages.dev/` inside an Android WebView. This restores the real product as the first screen instead of showing the temporary placeholder Compose shell.

That means the Android app currently presents the existing Home, Library, Museum, reading experience, appearance controls, visual effects and other deployed website features. It also means this build still requires an internet connection and the deployed 9cr site; it is not yet a fully offline, all-native Kotlin conversion.

## Source of truth and migration

The complete SvelteKit source and static assets remain preserved under `../web-archived/`. Treat that code as the feature and visual reference for the Android port. Do not replace it with placeholder screens, delete it, or claim native parity before each feature has been migrated and tested.

The intended next stage is to port the existing experience screen by screen into native Kotlin/Jetpack Compose while keeping the current WebView experience available as a working fallback. A native screen only replaces its web counterpart after feature parity is verified, including its interactions, settings, persistence, visual effects, accessibility and RTL behavior.

## Native architecture

- `app` — application entry point, navigation and dependency wiring.
- `ui/theme` — native 9cr Material 3 theme, color roles, typography and shapes.
- `core/data` — repositories and data sources.
- `core/datastore` — preferences and reading progress persistence.
- `feature/home` — native home and discovery.
- `feature/library` — local and catalogue book management.
- `feature/reader` — EPUB reading, pagination, settings, bookmarks, highlights and notes.
- `feature/settings` — appearance, reader and app preferences.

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
