# Native Android migration plan

## Owner-approved direction

Move 9cr Android from a remote-website WebView wrapper to a standalone Kotlin + Jetpack Compose application. Preserve the complete current SvelteKit website as a separate legacy archive; do not delete its source, assets, EPUBs, styles, configuration or history.

This document is a staged execution plan. It does not claim the migration is already implemented.

## Why this must be staged

The compatibility activity still loads `https://9cr.pages.dev`. The compatibility activity still loads the public website, while the complete source and assets are retained under `web-archived/`. The archive move does not itself create native feature parity.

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

**In progress:** the launcher now opens a native Compose shell with Home, Library and Settings destinations. The former WebView implementation is retained in `LegacyWebActivity` as a temporary compatibility route. This first slice does not claim feature parity.

- Establish a clean Kotlin/Compose module structure.
- Implement app entry, navigation, theme, Material 3 design tokens, typography, shapes, spacing, dynamic color and system bars.
- Add dependency injection only if the project needs it; keep the dependency set small.
- Add unit/UI test scaffolding and accessibility/RTL foundations.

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

### Phase 5 — Web archive and landing-page cutover

**Archive move completed in this PR; deployment validation remains pending.**
- The complete SvelteKit source, static assets, EPUBs, package manifests/lockfile, build scripts, Svelte/Vite/TypeScript configuration and legacy mobile compatibility files now live under `web-archived/`.
- Root npm scripts forward web checks/builds to the archived project. SvelteKit output remains at the repository-root `.svelte-kit/` path to preserve the existing Cloudflare Pages output location.
- CI now installs and validates the archived web project. Verify the Cloudflare Pages preview build before merging; update the Cloudflare Pages output directory only if the existing project setting does not match `.svelte-kit/cloudflare`.
- The separate Android-download landing page is not part of this archive move and can be created later.
- Keep the archive permanently and document restoration.

**Exit:** archived web build and Cloudflare preview succeed, the download landing page is separately deployed when ready, Android is standalone, and rollback is documented.

## Non-negotiable safety rules

- No direct changes to `main`; use feature branches and pull requests.
- No deletion of existing web code or assets.
- No Cloudflare production configuration changes before a tested preview build.
- No claims of native parity based only on a successful APK compilation.
- No merge or production release without explicit owner approval.
- Each phase is independently reviewable and revertible.

## Rollback

Before each phase, record the base commit and preserve the previous working build. Revert the phase PR or its merge commit to restore the prior repository state. For the final archive cutover, keep a tested Cloudflare configuration rollback and the pre-cutover Android artifact available. Never overwrite or force-push the original main history.
