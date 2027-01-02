# 9cr archived web application

This directory contains the preserved SvelteKit website and its original assets, dependencies and build configuration.

## Contents

- `src/` — SvelteKit application source, routes, components and server hooks.
- `static/` — artwork, fonts, music, sounds, book catalogue and EPUB files.
- `package.json` and `package-lock.json` — archived website dependencies.
- `svelte.config.js`, `vite.config.ts`, `tsconfig.json` — website build configuration.
- `scripts/build.mjs` — existing Cloudflare-compatible build entry point.
- `mobile/` and `vite.mobile.config.ts` — preserved legacy web/mobile compatibility project.

The website is retained for reference and rollback while the native Android app is developed. No content or assets are intentionally discarded.

The repository root keeps a small build wrapper so existing Cloudflare Pages build commands can continue invoking the archived project. SvelteKit output is configured to remain at the repository-root `.svelte-kit/` path to preserve the existing Pages build output location.

Android application sources live separately under `android/`.
