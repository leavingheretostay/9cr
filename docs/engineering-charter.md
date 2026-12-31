# Engineering charter

## Product responsibilities
- Reader: rendering, navigation, saved progress, selection and annotations.
- Library: imports, metadata, collections, storage and error recovery.
- Learning: accessible educational content and evidence-based exercises.
- Design/accessibility: consistent interaction, contrast, semantics, RTL and reduced motion.
- Android/offline: packaging, local storage, connectivity, lifecycle and release builds.
- Quality/security: regression tests, malformed files, dependency and privacy review.
- Lead: resolve integration conflicts, verify scope and report blockers. These are responsibilities, not claims of autonomous staff.

## Definition of done
1. Acceptance criteria and affected files documented.
2. Existing behavior preserved or intentional change explained.
3. Automated checks run; baseline failures identified rather than hidden.
4. Manual test steps include narrow phone, desktop, keyboard, RTL and offline where relevant.
5. Preview or artifact linked when available; unverified physical testing explicitly disclosed.
6. Rollback path and release impact documented.
7. Owner approval required before merging to main.

## Architecture
Prefer small feature modules and typed boundaries. Keep UI separate from persistence and file parsing. Use progressive enhancement. Avoid unnecessary dependencies, global state and irreversible data migrations. Do not store uploaded book contents remotely without explicit informed consent. Validate untrusted files and guard against excessive size or resource use.

## Testing matrix
- Web: current Chromium and Firefox; mobile viewport and desktop.
- Android: at least one physical low/mid-range device plus one newer device when available; test offline, process restart and back gesture.
- Content: EPUB with images, RTL text, missing metadata, malformed input and large chapters.
- Accessibility: keyboard, screen reader, zoom, reduced motion and sufficient contrast.
- Performance: compare startup, interaction latency and memory against baseline on same device/network.

## Release discipline
No direct main edits for feature work. Use small branches and PRs. Record base commit, test results and rollback. Debug APKs are test-only; production requires appropriate signing and verification. Do not promise offline support for a remote-only wrapper.
