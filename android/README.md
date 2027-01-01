# 9cr Android

A native Android application built with Kotlin and Jetpack Compose, not a WebView of the live website.

## Design direction

The visual direction takes broad inspiration from the calm, polished experience the owner admires in Morphe: dark canvas, restrained luminous accents, minimal chrome, generous spacing, subtle surfaces and fluid transitions. All 9cr layouts, colours and assets are original; Morphe source code, branding and proprietary artwork are not copied.

The first milestone establishes native Home, Library and Settings destinations. The Library is intentionally an honest foundation screen. EPUB import, local catalogue, reading progress and the native reader follow as independently testable milestones.

## Build

Requirements: Android SDK 35, JDK 17 or newer, Gradle 8.9.

```sh
gradle -p android testDebugUnitTest assembleDebug
```

Generate the standard local wrapper once with `cd android && gradle wrapper --gradle-version 8.9`, then use `./gradlew testDebugUnitTest assembleDebug`.

CI builds a debug APK for review. It is not a Play Store release and is not production-signed.
