# 9cr design-system reference

This implementation is informed by the uploaded `morphe-manager-main.zip` source archive, particularly its Compose theme, appearance settings, theme traits, selectable option groups, card previews, and motion/accessibility patterns.

## What was studied

- `app/src/main/java/app/morphe/manager/ui/theme/Color.kt` and `Theme.kt`: paired light/dark tonal roles and dynamic wallpaper colour on supported Android versions.
- `ThemeTraits.kt`: centralized treatment of monochrome surfaces, app/source accents, outlines, blur, elevation, dividers and icon treatments.
- `AppearanceSettings.kt`, `ThemeSelector.kt`, `AccentColorSelector.kt`, and `AppCardColorSelector.kt`: grouped appearance controls, compact selection tiles, accent swatches, and live previews.
- `SettingComponents.kt` and `MainNavigation.kt`: consistent settings rows, touch targets, selected navigation state, and surface layering.
- `Animations.kt` and the background selector: short eased transitions and reduced-motion support.

## 9cr implementation mapping

| Reference principle | 9cr implementation |
| --- | --- |
| Tonal surface hierarchy | `shared/design-tokens.json`, `src/styles/design-system.scss`, native `NineCrColors` |
| System / light / dark | Website theme preference and native Compose theme mode |
| Dynamic wallpaper palette | Native Material You colour scheme on Android 12+ |
| Neutral monochrome | Native and web monochrome palettes |
| Compact selected option tiles | Web Appearance / Reader pills and native `OptionRow` |
| Grouped settings surfaces | Web settings groups and native `SettingsGroup` |
| Accent swatches and preview | Website picker and native accent palette |
| Accessibility-aware motion | Shared CSS motion tokens and reduced-motion media query; Compose animated navigation |

## Originality and licensing

The uploaded archive is Morphe Manager, licensed under GPLv3 with additional Section 7 origin and trademark conditions described in its `NOTICE`. 9cr uses an independently implemented design system and its own layouts, branding, assets and source code. The archive is used as a visual/architectural reference; Morphe names, logos and proprietary artwork are not used as 9cr branding.

## Scope note

This is the design-system foundation and the first native appearance pass. It does not claim full feature parity with the entire Morphe Manager application. The website and native Android app remain separate experiences; native Android is launched through Jetpack Compose rather than loading the remote website as its primary UI.
