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

The repository root keeps a small build wrapper for Cloudflare Pages. SvelteKit builds inside `web-archived/.svelte-kit/cloudflare`; after a successful Pages build, `scripts/prepare-cloudflare-output.mjs` copies that generated directory to the repository-root `.svelte-kit/cloudflare` path expected by the existing Pages project settings. The GitHub workflow verifies this exact Cloudflare build path.

Android application sources live separately under `android/`.
