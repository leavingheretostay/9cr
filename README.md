# 9cr

> A quieter place to read.

**9cr is becoming an Android-first reading app.** The native Kotlin + Jetpack Compose application is the primary product. The website at [9cr.pages.dev](https://9cr.pages.dev) is its official landing page, with project information and links to Android downloads.

## Get the app

Android APK builds will be distributed through [GitHub Releases](https://github.com/leavingheretostay/9cr/releases). No Play Store publication is required for this stage.

## Project structure

| Area | Purpose |
| --- | --- |
| `android/` | Native Android application: Compose UI, local EPUB library, reader, settings and Android integrations. |
| `src/routes/+page.svelte` | Public 9cr app landing page and Android download links. |
| `src/routes/experience/` | Preserved original web experience during the native migration. |
| `src/routes/library/` and `src/routes/museum/` | Existing web routes retained during transition. |
| `shared/` | Platform-neutral book/progress contracts and design tokens. |
| `scripts/` | Repository validation and automation. |

## Native Android status

The first native milestone includes Home, Library and Settings, local EPUB import, EPUB metadata/chapter parsing, a basic chapter reader and Android 12+ Material You colours. Advanced reader controls, reading-position sync, bookmarks and the remaining web features are being migrated in follow-up milestones.

## Build

Requirements: Android SDK 35, JDK 17+ and Gradle 8.9.

```sh
gradle -p android testDebugUnitTest assembleDebug
```

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Web checks

```sh
npm ci
npm run check
npm run build
python scripts/check_architecture.py
python scripts/validate_catalog.py
```

The website remains a separate SvelteKit project during the migration so its existing routes, assets and services are preserved.

---

Made in Kashmir.
