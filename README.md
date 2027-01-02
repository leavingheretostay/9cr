# 9cr

> *Just a boy on the yellow brick road, searching for the viz.*

Not just about me anymore. Come in, press play, read, stay a while, and leave your footsteps.

**[Visit 9cr ↗](https://9cr.pages.dev)**

---

## Product spaces

| Space | What you'll find |
| --- | --- |
| **Fragments** | Poetry, words, and moments, with likes, comments, and sharing. |
| **Bookshelf** | A personal book collection and EPUB reading experience. |
| **Art gallery** | A collection of personal artwork. |
| **Music** | A player for listening directly on the site. |
| **Signature wall** | Leave your footsteps by signing the website. |
| **Museum** | Personal exhibits and community collections. |
| **My journey** | A cinematic glimpse into the story behind the site. |

## Repository status

9cr is transitioning to a **native Android application built with Kotlin and Jetpack Compose**. The web application is being preserved in full while its features are rebuilt for Android.

| Area | Current implementation | Destination |
| --- | --- | --- |
| Android | Native Compose home, library and settings foundation; the existing web experience remains available through a compatibility activity | Standalone native application with native navigation, library, EPUB reader, appearance and retained product features |
| Website | SvelteKit 2, Svelte 4, TypeScript and SCSS at the repository root | A small app-download landing page; complete original website preserved under `web/` after the native migration and deployment checks |
| Shared contracts | JSON book and reading-progress schemas plus design tokens in `shared/` | Versioned platform-neutral contracts used by native modules where appropriate |
| Backend | Supabase services, database migrations and edge functions | Native Supabase integration with explicit auth, storage and security boundaries |
| Documentation | Engineering notes and platform-specific guides in `docs/` | Architecture, feature parity, build, testing, release and migration guides |

**Migration status:** the Android launcher now opens a native Compose foundation. The previous website experience is still available as a temporary compatibility route while its features are migrated. The native EPUB reader and full feature parity are not yet complete.

## Repository map

```text
9cr/
├── android/       Native Android project
├── docs/          Architecture, engineering and migration documentation
├── shared/        Platform-neutral contracts and design tokens
├── scripts/       Repository validation and build helpers
├── src/           Current SvelteKit website source (preserve during migration)
├── static/        Current website assets, EPUBs, fonts, music and sounds
├── supabase/      Database migrations and Edge Functions
├── mobile/        Legacy mobile compatibility entry
├── web/           Web workspace notes
├── .github/       CI workflows
├── AGENTS.md      Repository engineering rules
└── README.md
```

The website has **not** been moved yet. Its source, static assets, build configuration and deployment inputs must remain intact until native parity is verified. The eventual move into `web/` will be one coordinated, reversible change that also updates Cloudflare Pages and CI.

## Build and validation

### Android

Requirements: JDK 17+, Android SDK 35 and Gradle 8.9.

```sh
gradle -p android testDebugUnitTest assembleDebug
```

### Website (preserved during migration)

Requirements: Node.js 20.

```sh
npm ci
npm run check
npm run build
```

### Repository contracts

```sh
python scripts/check_architecture.py
python scripts/validate_catalog.py
```

See [Architecture](docs/ARCHITECTURE.md), [Native Android migration](docs/NATIVE-ANDROID-MIGRATION.md), [Engineering charter](docs/engineering-charter.md), and [Android build guide](android/README.md).

## Design acknowledgement

The visual direction and repository-organization approach for 9cr were informed by studying the publicly available [Morphe project](https://github.com/MorpheApp). This is an acknowledgement of inspiration, not a claim of affiliation or endorsement. The native 9cr implementation is being developed independently with its own Kotlin code, branding and assets. Existing legacy source files retain their original provenance notices and are being preserved rather than silently altered.

## Safety and release discipline

- Work on feature branches and use reviewable pull requests.
- Keep the complete website source, assets and history intact until the native replacement has passed the documented parity and release gates.
- Keep the compatibility route until all required Android features have native replacements and the migration is verified.
- Never merge or publish a production release without owner approval.
- Every migration stage must include checks, a rollback path and an explicit list of what is and is not implemented.

## Elsewhere

[Instagram](https://instagram.com/9crlone) · [X](https://twitter.com/beingkashmire) · [LinkedIn](https://in.linkedin.com/in/leavingheretostay)

---

<sub>Made in Kashmir · Nasir Lone</sub>
