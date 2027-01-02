# 9cr

> *Just a boy on the yellow brick road, searching for the viz.*

Not just about me anymore. Come in, press play, read, stay a while, and leave your footsteps by signing the website.

**[Visit the website ↗](https://9cr.pages.dev)**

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

9cr is moving toward a **native Android application built with Kotlin and Jetpack Compose**. The migration is staged so that the working website and its complete source remain recoverable throughout the process.

| Area | Current implementation | Migration destination |
| --- | --- | --- |
| Website | SvelteKit 2, Svelte 4, TypeScript and SCSS at the repository root | Preserved as a separate legacy web application under `archive/web-legacy/` after native parity and deployment validation |
| Android | Kotlin Android shell using a hardened WebView and an origin-restricted Material You bridge | A standalone native Kotlin + Jetpack Compose application; no remote website as its primary UI |
| Shared contracts | JSON book and reading-progress schemas plus design tokens in `shared/` | Versioned platform-neutral contracts used by native modules where appropriate |
| Backend | Supabase services, database migrations and edge functions | Native Supabase integration with explicit auth, storage and security boundaries |
| Documentation | Engineering notes and platform-specific guides in `docs/` | Architecture, feature parity, build, testing, release and migration guides |

**Important:** the Android app is currently still a WebView wrapper. It is not yet a fully native reader. Do not treat the target architecture as completed functionality.

## Repository map

```text
9cr/
├── android/       Native Android project (migration target)
├── archive/       Reserved for preserved legacy implementations
├── docs/          Architecture, engineering and migration documentation
├── shared/        Platform-neutral contracts and design tokens
├── scripts/       Repository validation and build helpers
├── src/           Current SvelteKit website source (preserve until cutover)
├── static/        Current website assets, EPUBs, fonts, music and sounds
├── supabase/      Database migrations and Edge Functions
├── mobile/        Legacy mobile compatibility entry
├── web/           Web workspace notes
├── .github/       CI workflows
├── AGENTS.md      Repository engineering rules
└── README.md
```

The website source and assets remain at the root during the native rewrite because the current Android release still loads the deployed website. Their move into `archive/web-legacy/` is a later, coordinated cutover—not a standalone folder move.

## Build and validation

### Website (current)

Requirements: Node.js 20.

```sh
npm ci
npm run check
npm run build
```

### Android (current WebView baseline; native migration in progress)

Requirements: JDK 17+, Android SDK 35 and Gradle 8.9.

```sh
gradle -p android testDebugUnitTest assembleDebug
```

### Repository contracts

```sh
python scripts/check_architecture.py
python scripts/validate_catalog.py
```

See [Architecture](docs/ARCHITECTURE.md), [Native Android migration](docs/NATIVE-ANDROID-MIGRATION.md), [Engineering charter](docs/engineering-charter.md), and [Android build guide](android/README.md).

## Design direction

The Android application should use a coherent native Material 3 / Material You design system, with the calm surfaces, restrained motion, careful spacing and polished interactions that inform the project's Morphe-inspired visual direction. Recreate interaction principles with original 9cr implementation; do not copy Morphe source code, branding or proprietary artwork.

## Safety and release discipline

- Work on feature branches and use reviewable pull requests.
- Keep the current website source, assets and history intact until the native replacement has passed the documented parity and release gates.
- Do not remove the WebView fallback or change the production entry point before the native cutover is verified.
- Never merge or publish a production release without owner approval.
- Every migration stage must include checks, a rollback path and an explicit list of what is and is not implemented.

## Elsewhere

[Instagram](https://instagram.com/9crlone) · [X](https://twitter.com/beingkashmire) · [LinkedIn](https://in.linkedin.com/in/leavingheretostay)

---

<sub>Made in Kashmir · Nasir Lone</sub>
