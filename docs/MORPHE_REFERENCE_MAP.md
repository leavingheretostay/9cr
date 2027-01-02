# Morphe reference integration for 9cr

This document records the supplied `morphe-manager-main.zip` as the visual and interaction reference for 9cr.

## Source and licensing

- Upstream project: https://github.com/MorpheApp/morphe-manager
- Supplied archive license: GNU GPL version 3.
- Upstream `NOTICE` and the complete GPLv3 text are retained under `THIRD_PARTY_NOTICES/Morphe/`.
- 9cr remains its own product. Morphe names, logos, icons, illustrations and product-specific content are not adopted as 9cr branding.
- The Android Compose implementation is adapted to 9cr's Svelte/CSS website and WebView Android host; platform-specific Compose code is not pasted into Svelte.
- This integration is marked as a distinct 9cr adaptation. Preserve upstream copyright notices on any source files directly adapted from Morphe.

## Reference inventory and 9cr mapping

| Morphe source area | Reference behavior | 9cr implementation target |
|---|---|---|
| `ui/theme/Color.kt`, `Theme.kt` | Light/dark Material 3 role palettes, dynamic wallpaper palette, monochrome palette, pure-black surface option, custom accent derivation | `src/styles/morphe-system.scss`, Appearance settings, Android dynamic-colour bridge |
| `ui/theme/ThemeTraits.kt` | Centralized monochrome, app/source color, outlines, blur and elevation traits | `data-9cr-*` root attributes and shared CSS tokens |
| `ui/screen/shared/Defaults.kt` | 4dp spacing rhythm, 4–28dp shape scale, 48/52dp touch targets, 220/180ms motion | Shared CSS spacing, radius, touch and motion tokens |
| `ui/screen/shared/ConnectedShapes.kt`, `SegmentedGroup.kt` | Connected edge geometry, 4dp inner corners, rounded selected state, animated corner morphing | Shared connected-control CSS and Appearance/Reader pill groups |
| `ui/screen/shared/SettingComponents.kt` | Settings rows, section cards, dividers, switches, icon rows, info/empty states | Appearance, Reader, Motion and account settings |
| `ui/screen/shared/GlassButton.kt`, `FloatingPillBar.kt`, `MainNavigation.kt` | Floating glass navigation, selected-state capsule, responsive sidebar/navigation | Website navigation and Android WebView navigation surface |
| `ui/screen/shared/PageScaffold.kt`, `HeaderBar.kt` | Pinned headers, centered content columns, blur bands, scroll insets | Settings sheets, Library, Museum and reader headers |
| `ui/screen/shared/Animations.kt` | Shared springs, list entry/exit, folding and crossfade transitions | Website page/control transitions; reduced-motion handling |
| `ui/screen/shared/AnimatedBackground.kt`, `backgrounds/*`, `RandomBackground.kt` | Twelve ambient effects, stable random rotation, parallax and seasonal override | Shared 9cr background engine and seasonal effects |
| `ui/screen/settings/appearance/*` | Theme mode/style, accent picker, app/source colours, card colours, background picker | 9cr Appearance settings |
| `ui/screen/shared/GlassCardStyle.kt`, `CardBackground.kt` | Gradient/flat card treatment and contrast-aware content | Book, app, Museum and feature cards |

## Implementation principles

1. One appearance preference model drives the website and the Android app. Android's WebView renders the same website UI, so visual fixes do not drift between separate implementations.
2. Android 12+ wallpaper-derived Material You roles are sourced natively and passed through the origin-restricted WebView message bridge. Browser-only sessions use the documented fallback palette.
3. The Morphe spacing, shape and motion scales are shared tokens, not one-off values per component.
4. Connected segmented controls retain a 4px inner corner; only the selected segment morphs to the fully rounded capsule.
5. Theme traits are centralized. Monochrome neutralizes accents, outlines can be disabled globally, and blur can be disabled without changing layout.
6. Background animations stay viewport-fixed, pause when hidden/reduced-motion is active, and seasonal effects override the regular/random choice only during configured event windows.
7. 9cr-specific reader behavior, Museum moderation, account/data flows and book-library features remain intact; Morphe Manager's patcher-specific screens and domain logic are out of scope.

## Current phase

The initial shared design-token layer is being introduced first. Component-by-component and background-renderer ports follow in the same reversible feature branch; this reference map is the acceptance checklist, not a claim that every row is already complete.
