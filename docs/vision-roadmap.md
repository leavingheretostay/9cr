# 9cr — human-centered product roadmap

## Purpose
Help people read, learn and return to their own books, including on low-cost phones and unreliable connections. Keep the existing personal website intact. Do not require an account for basic reading where technically feasible.

## Current baseline (December 2026)
- SvelteKit 2, Svelte 4, TypeScript 5 and Vite as declared in package.json.
- Android packaging and a separate mobile entry exist. A live-website wrapper is not equivalent to an offline application.
- Existing reader changes may live on separate branches. Audit their current status before integrating.
- This is a roadmap, not evidence of implementation or physical-device testing.

## Technology decision
Keep SvelteKit and TypeScript as the default web stack. No rewrite without measurable benefit, migration plan, compatibility review and rollback. Introduce strict TypeScript incrementally for new modules. Evaluate a locally packaged Capacitor shell against native Kotlin only after measuring offline behavior, storage and maintenance costs. Consider native Kotlin for device-specific features if justified. Do not assume a newer language fixes product or usability problems.

## Milestones (priority order, not calendar promises)

### 0. Reliability
- Inventory open PRs and existing routes; reconcile Android and reader branches safely.
- Establish baseline checks and record failures separately from regressions.
- Add tests for reader navigation, saved position, text selection and book opening.
- Exit: reproducible build, documented rollback, no unreviewed main merge.

### 1. Reading without barriers
- Resume where the reader stopped; preserve original page references where available.
- Adjustable typography, contrast, keyboard access, RTL and screen-reader semantics.
- Verify with EPUB fixtures: long books, images, Arabic/Urdu text, missing metadata.
- Exit: navigation and resume verified on browser and Android test devices.

### 2. Library and offline access
- Local import, validation and graceful error handling for supported formats.
- Store books and progress locally with explicit storage controls; use IndexedDB or platform storage after evaluating quotas.
- Offline shell and cached books; test first launch online and subsequent launch offline.
- Exit: airplane-mode reading after a successful download; no silent loss of progress.

### 3. Learning and inclusion
- Short explanations, optional notes and practice for educational material.
- Support Kashmiri, Urdu and English without assuming identical scripts or direction.
- Only publish content with verified provenance and appropriate rights.
- Exit: pilot with real learners and educators; collect consent-based feedback.

### 4. Distribution
- Reproducible Android builds, release notes, versioning and signed production release when credentials are available.
- Keep test builds clearly marked; verify installation and updates on physical devices.
- Exit: web/Android parity checklist, release rollback and support path.

## Measures
Track successful book opens, resume accuracy, offline success, accessibility defects, crash/error rates and user-reported task completion. Avoid collecting reading contents or sensitive personal data. Define baselines before claiming improvement.

## Working rules
Separate branches, reviewable PRs, preview where available, no merge without owner approval, explicit test evidence and easy rollback. Preserve the personal website and existing reader features.
