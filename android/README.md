# 9cr Android

The Android application is a native Kotlin + Jetpack Compose experience. It does not load the live 9cr website as its primary interface.

## Current native foundation

- Native Home, Library and Settings destinations.
- EPUB import through Android's system document picker.
- Imported books are copied into app-private storage and remain on the device.
- EPUB package metadata, reading order and XHTML chapter text are parsed locally.
- A native chapter reader with chapter navigation.
- Material You wallpaper-derived colour schemes on Android 12 and newer, when enabled in Settings.
- A calm dark 9cr fallback theme on older Android versions.

## Build

Requirements: Android SDK 35, JDK 17 or newer, Gradle 8.9.

```sh
gradle -p android testDebugUnitTest assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

## Migration status

The native reader foundation is being built in stages. Features from the former website experience—including advanced reading controls, saved reading position, bookmarks, library discovery, community content and the remaining settings—must be migrated and verified before the old web experience is retired. The SvelteKit website remains a separate product landing page and the legacy web experience is preserved during migration.
