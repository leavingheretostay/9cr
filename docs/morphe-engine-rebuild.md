# Morphe-inspired background engine rebuild

This branch is a clean rebuild from current main. Experimental PR #27 is not a dependency.

## Architecture
- Separate deterministic simulation and rendering.
- One active effect at a time; preserve existing navbar snow as a selectable effect.
- Device pixel ratio, visibility, reduced motion and frame budget handled centrally.
- Versioned persistent settings; safe defaults and migration.
- Web first; Android wrapper uses the same web engine unless a native implementation is explicitly required.
- Seasonal precedence: None disables all; New Year overrides winter; Halloween uses its own calendar window.
- Regular random selection excludes seasonal-only effects.

## Acceptance
- No effect marked complete without source comparison and browser verification.
- Test resize, theme, speed zero, reduced motion, date boundaries, cleanup and navigation.
- Build and check before merge. Keep production and PR #27 untouched.
- GPL-derived code requires license review and attribution before distribution.
