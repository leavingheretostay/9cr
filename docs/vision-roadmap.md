# 9cr — human-centered product roadmap

## Purpose
Help people read, learn and return to their own books, including on low-cost phones and unreliable connections. Preserve the existing personal website and its complete source during the Android migration. Do not require an account for basic reading where technically feasible.

## Current baseline (January 2027)
- The website is SvelteKit 2, Svelte 4, TypeScript 5 and Vite, with source at the repository root.
- The current Android application is a Kotlin Activity with a hardened WebView and an origin-restricted Material You bridge. It is not yet a standalone native reader.
- The website contains the current EPUB reader, catalogue, reader preferences and browser-side reading state.
- Existing reader and Android behavior must be audited from the current default branch before migration work; branch-only work is not assumed to be integrated.
- This is a roadmap, not evidence of implementation or physical-device testing.

## Technology decision
The owner has explicitly chosen a standalone **native Kotlin + Jetpack Compose Android application**. This decision replaces the earlier proposal to merely evaluate Capacitor versus native Android. It does not authorize a careless rewrite or deletion of the website.

Keep the existing SvelteKit/TypeScript website intact while the native app is built. Android must progressively replace its WebView dependency with native screens, local data and a native EPUB reading experience. Only after the native feature-parity and release gates pass should the complete website source and build inputs move into `archive/web-legacy/`. Coordinate the archive move with Cloudflare Pages, CI, scripts, asset paths and rollback. The archived source must remain preserved and buildable where practical.

Do not assume that changing languages automatically improves usability, performance or reliability. Every native feature must be justified by a user-visible requirement and verified against acceptance criteria.

## Milestones (priority order, not calendar promises)

### 0. Reliability and migration guardrails
- Correct repository documentation to describe the actual WebView baseline and native target.
- Inventory existing routes, reader behavior, assets, backend operations and data persistence.
- Establish build/test baselines and record failures separately from regressions.
- Define archive/cutover and rollback requirements before moving web files.
- Exit: architecture is documented, the existing app still builds, and no production behavior has changed.

### 1. Native foundation
- Establish Kotlin/Compose application structure, native navigation and the 9cr Material 3 design system.
- Implement system/dynamic colors, typography, spacing, shapes, motion and accessibility foundations.
- Add unit/UI test scaffolding, RTL support and lifecycle-safe state handling.
- Exit: native app launches without loading the remote website and core navigation/theme behavior is tested.

### 2. Native library and EPUB reading
- Implement safe local book import, catalogue/library, metadata and cover handling.
- Implement EPUB rendering, section/page navigation, reading position, typography, themes, search, bookmarks, highlights and notes.
- Test large and malformed EPUBs, embedded resources, Arabic/Urdu RTL text, process recreation and offline reading.
- Define migration/export behavior for existing browser-side reading state; do not assume Android can access website localStorage.
- Exit: a user can import and read a book offline, resume accurately and use the documented reader tools.

### 3. Native product features and backend
- Build the retained home, settings, appearance, gallery and community experiences natively where they belong in Android.
- Reuse Supabase only through secure, least-privilege access; privileged operations remain server-side.
- Implement media lifecycle behavior if music remains in Android scope.
- Explicitly record any website-only features that are intentionally not included in Android.
- Exit: every retained feature has acceptance criteria, error/empty states and verification evidence.

### 4. Release and parity validation
- Test clean install, upgrades, offline use, process death, low-storage conditions, accessibility and data preservation.
- Verify on physical Android devices when available; disclose unavailable tests.
- Keep the previous WebView APK/build available for rollback until the native release is accepted.
- Exit: parity checklist signed off, no unapproved data loss, reproducible release build and tested rollback.

### 5. Web archive cutover
- Move the complete SvelteKit source, static assets, EPUBs, package manifests/lockfile, build scripts, Svelte/Vite/TypeScript configuration and required deployment files into `archive/web-legacy/`.
- Update Cloudflare Pages build root/output, CI workflows, repository scripts and all affected paths in the same reviewed change.
- Verify the archived website still builds and deploys if the owner wants to keep the public website online.
- Verify Android no longer uses a remote website as its primary UI.
- Keep the archive permanently and document how to restore or redeploy it.
- Exit: native Android is standalone, archive integrity is checked, deployment behavior is verified and rollback is documented.

## Measures
Track successful book opens, resume accuracy, offline success, accessibility defects, crash/error rates and user-reported task completion. Avoid collecting reading contents or sensitive personal data. Define baselines before claiming improvement.

## Working rules
Separate branches, reviewable PRs, previews where available, no merge without owner approval, explicit test evidence and easy rollback. Preserve the website, its assets and its history until the archive cutover is independently verified.
