# Native Android migration plan

## Owner-approved direction

Move 9cr Android from a remote-website WebView wrapper to a standalone Kotlin + Jetpack Compose application. Preserve the complete current SvelteKit website as a separate legacy archive; do not delete its source, assets, EPUBs, styles, configuration or history.

This document is a staged execution plan. It does not claim the migration is already implemented.

## Why this must be staged

The compatibility activity still loads `https://9cr.pages.dev`. Moving the website code before replacing that dependency would either break the compatibility route or leave Android dependent on a supposedly archived application. The website also contains substantial behavior and assets; a native shell alone is not a replacement.

## Feature inventory to preserve or explicitly retire

| Area | Current website behavior | Native migration requirement |
| --- | --- | --- |
| Home/navigation | Home sections and navigation | Native navigation and equivalent entry points |
| Library | Catalogue-driven bookshelf and recent books | Native library, metadata and recent items |
| EPUB reader | EPUB loading, cover/section navigation, page turning, text selection, search, typography, themes, RTL, bookmarks, highlights and notes | Native EPUB engine and reader UI with parity tests |
| Reading state | Browser localStorage for position, preferences, bookmarks and annotations | Versioned local persistence and migration/export plan |
| Appearance | Light/dark/system themes, Material You bridge, background/effect preferences | Native theme system, dynamic colors and accessible appearance controls |
| Background effects | Ambient, seasonal and interactive canvas effects | Decide feature-by-feature which effects have meaningful native equivalents; preserve web archive intact |
| Fragments/community | Likes, comments, sharing and comment moderation endpoint | Native Supabase-backed flows with server-side privileged actions |
| Music | Audio playback, progress and likes | Native media playback lifecycle and notification behavior, if retained |
| Art/gallery | Artwork collections and navigation | Native gallery or documented web-only scope |
| Museum/community | Auth, image collection uploads, moderation, likes and comments | Native flows with storage rules and moderation safeguards, or explicit web-only scope |
| Signature wall | Signatures and related visualizations | Native equivalent or explicit web-only scope |
| Backend | Supabase database, migrations, Edge Functions and SvelteKit API route | Reuse secure backend contracts; never move privileged secrets into the app |

The feature inventory must be reconciled against the full source before any feature is marked migrated. If a feature is intentionally excluded from Android, record that decision rather than silently dropping it.

## Execution phases

### Phase 0 — Architecture and repository guardrails

- Correct documentation to describe the actual WebView baseline.
- Record the target native architecture, feature inventory and archive/cutover conditions.
- Keep the production web app and current Android behavior unchanged.

**Exit:** documentation agrees with source; no production behavior changed.

### Phase 1 — Native foundation

**Current implementation on `native/complete-kotlin-migration`:** the launcher is now the Compose `MainActivity`; the WebView activity is retained only as a non-launcher compatibility component. The native app has Home, Library, Museum and Settings destinations. Library supports importing EPUB files into app-private storage, parsing EPUB package metadata/spine and displaying chapter text in an offline native reader with chapter navigation and text-size controls.

**Still incomplete in this phase:** persistent reading position, robust pagination/layout, embedded EPUB resources/fonts/images, RTL-specific reader layout, search, bookmarks, highlights, notes, reader themes, persistent appearance preferences, full Home parity, native Museum and community integration, audio playback, fragments/comments, signature wall, and native background/seasonal effects. These must not be described as migrated until implemented and tested.

- Establish a clean Kotlin/Compose module structure.
- Implement app entry and native navigation.
- Build the offline EPUB import/parser/reader foundation.
- Add unit/UI tests and accessibility/RTL foundations.

**Exit:** native app launches without loading the website and has tested navigation/theme foundations.

### Phase 2 — Local library and EPUB engine

- Define supported EPUB behavior and test fixtures before selecting or implementing the parser.
- Implement safe local import, metadata, cover extraction, section navigation, text layout, pagination, search and resource loading.
- Implement reading progress, bookmarks, highlights, annotations and reader preferences using versioned local storage.
- Test malformed and large EPUBs, embedded images/fonts, RTL Arabic/Urdu text, process recreation and offline use.

**Exit:** a user can import/open/read a book fully offline, resume accurately and use the documented reader tools.

### Phase 3 — Native product features

- Build home, library, settings, appearance, and other retained screens.
- Port Supabase auth/community behavior only where needed, with least-privilege access and server-side privileged operations.
- Implement media playback lifecycle if music remains in Android scope.
- Decide explicitly which website-only experiences are intentionally not part of the Android app.

**Exit:** every retained feature has acceptance criteria and automated/manual verification.

### Phase 4 — Data migration and release validation

- Define optional migration/export for browser-side reading state; never assume Android can read website localStorage.
- Test upgrades, clean installs, process death, offline operation, low-storage errors and accessibility.
- Build a release candidate and verify on physical devices.
- Keep the old WebView build available for rollback until the native release is accepted.

**Exit:** parity checklist signed off, no production data loss, release/rollback procedure tested.

### Phase 5 — Web archive cutover

Only after Phase 4:
- Move the entire web application, static assets and all required Node/Svelte/Vite/TypeScript configuration into `web/legacy/` using a complete file move, not a selective copy. Create the separate download landing page under `web/landing/`.
- Include `src/`, `static/`, package manifests/lockfile, build scripts, Svelte/Vite/TypeScript configuration, mobile compatibility files where still relevant, and deployment-specific files.
- Update Cloudflare Pages build root/output, CI workflows, architecture scripts, relative paths and documentation in the same pull request.
- Keep the website deployable from its archive location if the owner wants the public website to remain online.
- Verify the native Android app no longer contains or invokes the remote website URL as its primary UI.
- Keep the archive permanently and document restoration.

**Exit:** legacy archive build succeeds, the download landing page is deployed, Android is standalone, and rollback is documented.

## Non-negotiable safety rules

- No direct changes to `main`; use feature branches and pull requests.
- No deletion of existing web code or assets.
- No Cloudflare production configuration changes before a tested preview build.
- No claims of native parity based only on a successful APK compilation.
- No merge or production release without explicit owner approval.
- Each phase is independently reviewable and revertible.

## Rollback

Before each phase, record the base commit and preserve the previous working build. Revert the phase PR or its merge commit to restore the prior repository state. For the final archive cutover, keep a tested Cloudflare configuration rollback and the pre-cutover Android artifact available. Never overwrite or force-push the original main history.
