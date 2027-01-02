# Web application workspace

The production SvelteKit application currently lives at the repository root: `src/`, `static/`, root `package.json` and SvelteKit/Vite configuration.

This file marks the web workspace without duplicating or relocating the app. Keeping the source in place preserves Cloudflare Pages settings, asset paths, imports and existing behaviour.

A future web-only migration may move the app under `web/`, but only after deployment roots, asset URLs, mobile build, CI and rollback have been validated together. Do not move the Svelte app as part of native Android work.
