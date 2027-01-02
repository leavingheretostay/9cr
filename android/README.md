# 9cr Android

The Android app hosts the live 9cr website in a hardened WebView and exposes a small, origin-restricted native bridge for Android Material You colours.

## Material You integration

On Android 12 and newer, the native bridge reads the platform's wallpaper-derived dynamic light or dark colour scheme through AndroidX Compose Material 3. The website requests the matching scheme when its Material You appearance is selected, applies the resulting roles to its CSS design tokens, and synchronises the Android status/navigation bars to the page surface.

On Android versions before 12, the bridge supplies a Material 3 fallback palette. The live website remains available in the regular browser; wallpaper-derived colours are available only inside the 9cr Android app because ordinary websites cannot read Android's private dynamic colour resources.

## Build

Requirements: Android SDK 35, JDK 17 or newer, Gradle 8.9.

```sh
gradle -p android testDebugUnitTest assembleDebug
```

The app loads https://9cr.pages.dev. JavaScript is enabled for the site, file/content access is disabled, mixed content is blocked, and only the 9cr origin can remain inside the app. Other web links are handed to the system browser.
