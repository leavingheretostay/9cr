# Morphe settings, sources and color-picker audit

This audit is based on the public `MorpheApp/morphe-manager` repository at commit `f0426d58b56198504f46bda59714235fb1237d7d` (branch `main`). The repository tree contained 1,292 entries and was not truncated.

## Scope and verified files

| Area | File | Lines | Blob SHA |
|---|---|---:|---|
| Settings landing page | [SettingsPage.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/settings/SettingsPage.kt) | 244 | `6fbafc79ef2636d31aeafd00dad182e4bdc44819` |
| Settings destination model | [SettingsSubpage.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/settings/SettingsSubpage.kt) | 76 | `acda73f3441fcb574ac5be5da303fb08f22d5a79` |
| Subpage router | [SettingsSubpageScreen.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/settings/SettingsSubpageScreen.kt) | 80 | `7c6a1e846608d7f9231900362fe1fbfa536943d8` |
| Navigation contract | [SettingsNavigation.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/settings/SettingsNavigation.kt) | 28 | `d871697a3d61eb5769764c99d716241259dda230` |
| Search interaction | [SettingsSearch.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/shared/SettingsSearch.kt) | 184 | `b9d8d47b091d6f027daf7b4f98d1047e4e9140b2` |
| Appearance page | [AppearanceSettings.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/settings/AppearanceSettings.kt) | 446 | `0cb358c48c6d06f9eb5fb674f0eefaa7f77b5f21` |
| Color-picker dialog | [ColorPickerDialog.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/shared/ColorPickerDialog.kt) | 323 | `0322f04e5eb0786833dfa10c86640f97db311d5d` |
| Saturation/value canvas | [ColorPickerCanvas.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/shared/colorpicker/ColorPickerCanvas.kt) | 181 | `527ac59b64a26d1564d3721b01569c2b6abab09b` |
| Preset grid and option cards | [ColorPresets.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/shared/colorpicker/ColorPresets.kt) | 395 | `5754d304110981686f8abe85f5c839091bf895d3` |
| Sources page | [SourcesPage.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/sources/SourcesPage.kt) | 840 | `7d99e0b7c76dc6a4b14dea4c419662f80af6346d` |
| Source cards | [SourceCard.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/sources/SourceCard.kt) | 838 | `d7b6ff6a655f3b9bb13e5edad2cb92e1625f5d09` |
| Add-source panel | [AddSourcePanel.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/screen/sources/AddSourcePanel.kt) | 499 | `74cf7813ce32a3aa29c8d526ef0e12fbd2a8fdee` |
| Settings state/view model | [SettingsViewModel.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/viewmodel/SettingsViewModel.kt) | 542 | `e75a9725c9319ff27d92e30a863a6894dc4d19f5` |
| Theme state/view model | [ThemeSettingsViewModel.kt](https://github.com/MorpheApp/morphe-manager/blob/f0426d58b56198504f46bda59714235fb1237d7d/app/src/main/java/app/morphe/manager/ui/viewmodel/ThemeSettingsViewModel.kt) | 171 | `807a8f3ea697a3b4caf503dff91c87c6717374ef` |

**Total inspected Kotlin source:** 4,866 lines across 14 files. Counts are line counts from the retrieved file contents; they are not estimates.

## Behaviour and architecture map

### Settings
- The landing page is assembled from named sections and grouped settings rows rather than one flat list.
- General settings open subpages through a navigation contract; the subpage enum/model supplies title, summary, icon and searchability.
- Search covers both landing-page rows and searchable subpages. Results route to the corresponding page.
- Settings state is not held by the screen alone: view models, preference/domain services and platform services supply values and actions.
- Appearance is a dedicated subpage. Its controls include theme/language, accent and app/source colour modes, card colours, effects, outlines, blur and screen-related preferences.

### Sources
- The Sources page is a domain-specific manager, not a generic list. It supports search, sorting, grouping, selection, reorder, category actions, source updates and add-source flows.
- A source card exposes patch count, version, supported apps, browser/issue links, sharing/export actions, status badges and per-source prerelease/experimental controls where applicable.
- The add-source panel distinguishes remote URLs from local bundle files, validates inputs, handles duplicates and offers app-selection options.
- The source behaviour depends on bundle/domain repositories and view-model state. A static card-only reproduction would not reproduce those semantics.

### Color picker
- The picker works in HSV space, with a saturation/value canvas and a separate hue strip.
- It shows before/after comparison, an editable hexadecimal value, preset swatches, and optional semantic colour modes (a token/follow mode versus a custom colour).
- Presets and canvas gestures update the same HSV state; the hex field validates input and synchronizes valid colours back into the picker.
- Save/cancel are explicit dialog actions. The picker adapts its layout for landscape rather than forcing the entire control stack into a short viewport.

## Verified resource-key dictionary

The keys below were found in the inspected Kotlin files. English display values are from `app/src/main/res/values/strings.xml` at the audited commit. Some keys are resolved by plural resources rather than `R.string`.

### Settings and appearance
| Resource key | English value |
|---|---|
| `settings_search` | Search settings |
| `settings` | Settings |
| `search_no_results` | No results found |
| `settings_section_general` | General |
| `settings_appearance_theme` | Theme |
| `settings_appearance_accent_color` | Accent color |
| `settings_appearance_color_accents` | App and source colors |
| `settings_appearance_app_card_colors` | Card colors |
| `settings_appearance_effects` | Effects |
| `settings_appearance_screens` | Screens |
| `settings_appearance_app_language` | Present in resources; value not expanded in this audit |
| `settings_appearance_translation_language` | Present in resources; value not expanded in this audit |
| `settings_appearance_pure_black` | Present in resources; value not expanded in this audit |
| `settings_appearance_outlines` | Present in resources; value not expanded in this audit |
| `settings_appearance_blur` | Present in resources; value not expanded in this audit |

### Color picker
| Resource key | English value |
|---|---|
| `save` | Save |
| `color_picker_shade` | Saturation and brightness |
| `color_picker_hue` | Hue |
| `custom_color` | Custom color |
| `state_selected` | Present in resources; value not expanded in this audit |
| `state_not_selected` | Present in resources; value not expanded in this audit |

### Sources
| Resource key | English value |
|---|---|
| `sources_search` | Search sources and patches |
| `sources_management_source_blocked_badge` | Blocked |
| `sources_dialog_add_source` | Add patch source |
| `sources_dialog_remote_url` | Source URL |
| `sources_dialog_local_files` | Select patch source files |
| `sources_management_open_in_browser` | Open in browser |
| `sources_management_report_issue` | Report an issue |
| `sources_management_prerelease_toggle` | Pre-release patches |
| `sources_management_experimental_versions_toggle` | Experimental app versions |
| `sources_apps` | Apps |
| `patches` | Patches |
| `version` | Version |
| `share` | Share |
| `sources_management_subtitle` | Plural resource |
| `source_count` | Plural resource |
| `sources_apps_count_with_new` | Plural resource |
| `patch_count` | Plural resource |

## Dependency ledger

This is a verified *direct-import* ledger for the selected files, not a claim that every transitive implementation file in the repository has been recursively enumerated.

- **SettingsPage.kt:** Jetpack Compose animation/layout/runtime; AndroidX resources; Morphe settings subpage, advanced and system settings packages; shared settings UI; home onboarding/tour state; HomeViewModel and SettingsViewModel; Material Symbols; Koin dependency injection; UserMessages.
- **SettingsSubpage.kt:** AndroidX StringRes and ImageVector; Morphe resources; shared icon direction helper; Material Symbols.
- **SettingsSubpageScreen.kt:** Android activity integration; Compose; advanced patch options and patcher screens; system About/APK/installer/notifications/backup/storage screens; shared subpage scaffold; HomeViewModel and PatchOptionsViewModel; Koin.
- **SettingsSearch.kt:** Compose animation, layout, runtime and graphics; Kotlin rounding.
- **AppearanceSettings.kt:** Android Activity/Build APIs; Compose; lifecycle-aware state; theme and app-card domain models; appearance selector components; shared dialogs/options; theme helpers and ThemeSettingsViewModel; app locale; coroutines; Koin.
- **ColorPickerDialog.kt:** Compose animation, material, layout, state-saveable and graphics; shared dialog primitives; HSV/hex conversion; canvas/preset components; Material Symbols.
- **ColorPickerCanvas.kt:** Compose Canvas, pointer gestures, geometry, drawing, state saver and semantics.
- **ColorPresets.kt:** Compose animation/foundation/material/layout/semantics; shared shape/interaction helpers; colour contrast/darken utilities; Material Symbols.
- **SourcesPage.kt:** Android intents/context/haptics; Compose lazy lists, animation, lifecycle and saveable state; bundle/domain models and repositories; source grouping/sorting/filtering; HomeViewModel and source-list state; notifications; shared UI; Material Symbols; Koin; reorderable list library.
- **SourceCard.kt:** Compose animation/foundation/material/semantics; bundle status and source domain models; blocklist repository; patcher version; shared UI; theme colour helpers; Material Symbols.
- **AddSourcePanel.kt:** Android URI/clipboard/context; Compose forms, keyboard, scrolling and saveable state; remote URL validation and local-file checks; NewSourceOptions; notifications; shared dialog/option UI; code-host utilities; coroutines; Koin.
- **SettingsViewModel.kt:** Android permissions/package manager; lifecycle/viewModelScope; installer/APK/patch repositories; preference manager; patch selection and source mute repositories; access-token/network services; flows and coroutines.
- **ThemeSettingsViewModel.kt:** Android Application; Compose state; lifecycle; theme/background/random interval and app-icon domain services; theme colour models; locale; coroutines.

### Important transitive dependencies to resolve before a native port
The imports above point to further source files and platform services. A faithful native port must additionally trace:
1. Shared UI primitives used by the settings and source screens (section/group/item rows, subpage scaffold, dialogs, option groups, switches, sliders, search field, scrollbars and insets).
2. Preference persistence and migrations behind PreferencesManager, theme/background settings and app-icon management.
3. Source bundle repositories, metadata/version checking, local file import, URL validation, blocklist, changelog, app target selection and source update orchestration.
4. Reorderable list implementation and the Material Symbols icon artifact.
5. String/plural resources and accessibility descriptions for all rows, statuses, actions and dialogs.
6. Android-specific services (file picker, package manager, installer, clipboard, haptics, permissions and lifecycle).
7. Tests for state transitions, URL validation, source ordering, selection and HSV/hex conversion.

These are marked as **transitive follow-up work**, not falsely reported as zero dependencies.

## 9cr implementation notes

The 9cr repository is a SvelteKit website plus a separate native Android app. Its current web settings implementation is `src/components/organisms/BackgroundSettings.svelte`, backed by `src/lib/background/preferences.ts` and Supabase Google OAuth. Its active preference contract is local-first and includes theme, background, seasonal events, speed, parallax, reduced motion and random interval. The Settings redesign in this branch preserves that existing contract and authentication flow; it does not import Morphe/Kotlin dependencies or alter database/RLS policies.

The accompanying HTML lab is an original, standalone interaction prototype. It is intentionally not a verbatim source-code copy and does not connect to Morphe or a live source repository. Source cards and add-source actions in the lab are local demonstration state only.

## Licensing and copying boundary

The reference repository includes the GNU GPL version 3 license and its files contain copyright notices. This branch does not transplant its Kotlin source or proprietary branding/assets. The prototype reimplements the interaction concepts with original HTML/CSS/JavaScript and 9cr styling. Any future reuse of actual GPL-covered source would require a separate compatibility and attribution review.

## Audit limitations

- The audit covers the 14 named files and their direct imports, plus the named resource keys found in those files.
- It is not a recursive audit of every dependency, test, translation or resource file in Morphe.
- The web reference is a point-in-time snapshot at the commit above. Re-check upstream before relying on it for a later release.
