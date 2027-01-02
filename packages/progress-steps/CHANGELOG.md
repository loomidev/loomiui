# @loomidev/progress-steps

## 1.8.1

### Patch Changes

- @loomidev/progress@1.8.1

## 1.8.0

### Patch Changes

- @loomidev/progress@1.8.0

## 1.7.0

### Patch Changes

- @loomidev/progress@1.7.0

## 1.6.0

### Patch Changes

- @loomidev/progress@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/progress@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/progress@1.4.2

## 1.4.1

### Patch Changes

- @loomidev/progress@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies [10d9d17]
- Updated dependencies [591516f]
  - @loomidev/progress@1.4.0

## 1.3.2

### Patch Changes

- @loomidev/progress@1.3.2

## 1.3.1

### Patch Changes

- @loomidev/progress@1.3.1

## 1.3.0

### Patch Changes

- @loomidev/progress@1.3.0

## 1.2.0

### Minor Changes

- 39521b4: `<loomi-progress-steps>` accepts `orientation="auto"`, which stacks the steps when their container is too narrow for them side by side, uses less padding at `size="small"`, and adds `--loomi-progress-step-padding` and `--loomi-progress-step-panel-padding`. CSS in `<loomi-table>`'s `<template slot="styles">` now always wins over the table's own styles. `<loomi-profile-menu>`, `<loomi-dropmenu>` and `<loomi-context-menu>` no longer draw lines between items when `divided` is off or `"false"`.

### Patch Changes

- Updated dependencies [39521b4]
  - @loomidev/progress@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/progress@1.1.0

## 1.0.0

### Patch Changes

- Updated dependencies [ecb0fb6]
- Updated dependencies [c50fb32]
  - @loomidev/progress@1.0.0

## 0.18.0

### Patch Changes

- @loomidev/progress@0.18.0

## 0.17.0

### Patch Changes

- @loomidev/progress@0.17.0

## 0.16.0

### Patch Changes

- @loomidev/progress@0.16.0

## 0.15.0

### Patch Changes

- @loomidev/progress@0.15.0

## 0.14.0

### Patch Changes

- @loomidev/progress@0.14.0

## 0.13.0

### Patch Changes

- @loomidev/progress@0.13.0

## 0.12.0

### Patch Changes

- @loomidev/progress@0.12.0

## 0.11.0

### Patch Changes

- @loomidev/progress@0.11.0

## 0.10.0

### Patch Changes

- ee9d5a7: Cut what components cost a consumer bundle.
  
  - Icons load on demand. `@loomidev/icons` no longer inlines Heroicons: each icon is its own module, loaded the first time it renders, through the new `loomiIcon()` directive, `hasLoomiIcon()` and `loadLoomiIcon()`. `getLoomiIcon()` now returns only icons that are ready (registered, provided or already loaded). `import "@loomidev/icons/all"` restores the eager set. Components ship their own chrome icons statically via `provideLoomiIcons()`. The Heroicons set is now complete (324 icons per variant).
  - Iconsax and Untitled UI are opt-in: `import "@loomidev/icons/iconsax"` / `"@loomidev/icons/untitledui"`. Until then their names are unknown and `<loomi-icon>` falls back to its slot with a one-time console warning. `<loomi-text-editor>` registers the toolbar icons it uses, so it needs neither.
  - Every package declares `"sideEffects"` precisely, so bundlers tree-shake unused modules.
  - `@loomidev/button` safelists only the utility classes it builds at runtime; its compiled styles drop from 89 KB to 14 KB. The button is now about 8.4 KB min+gz including styles (was about 102 KB).
  - `LOOMI_CONTROL_SIZES` moved to core's `size` module (same export from `@loomidev/core`), so importing it no longer pulls in the field stylesheets.
  - Each README has a Bundle size section, and `pnpm check:bundle-size` reports every package's size in CI with a 10 KB hard limit on the button.
- Updated dependencies [ee9d5a7]
  - @loomidev/progress@0.10.0

## 0.9.0

### Patch Changes

- @loomidev/progress@0.9.0

## 0.8.0

### Minor Changes

- 661d4c0: **Breaking:** every `size` attribute (and `blur-size`, `image-size`, `icon-size`, `avatar-size`) now uses one ordered scale from `@loomidev/core`: `tiny` < `small` < `regular` < `medium` < `big` < `huge` < `omg`. A name means the same position in every component, every component defaults to `regular`, and an unsupported name renders as `regular`. The old names are removed, with no aliases.
  
  Renamed sizes:
  
  | Component                                  | Attribute    | Old → new                                                                                           |
  | ------------------------------------------ | ------------ | --------------------------------------------------------------------------------------------------- |
  | modal                                      | `size`       | `medium` → `regular` (default), `large` → `big`, `xl` → `huge`                                      |
  | modal                                      | `blur-size`  | `medium` → `regular` (default), `large` → `big`, `xl` → `huge`                                      |
  | card                                       | `size`       | `default` → `regular`, `sm` → `small`                                                               |
  | drawer                                     | `size`       | `medium` → `regular` (default), `large` → `big`                                                     |
  | empty-state                                | `image-size` | `medium` → `regular` (default), `large` → `big`, `xl` → `huge`                                      |
  | side-nav                                   | `icon-size`  | `large` → `big`                                                                                     |
  | spinner                                    | `size`       | `small` → `regular` (default), `xl` → `huge`; the `sm`/`md`/`lg` aliases are removed                |
  | bell, otp                                  | `size`       | `small` → `regular` (default)                                                                       |
  | rating                                     | `size`       | `small` → `regular` (default)                                                                       |
  | progress-circle                            | `size`       | `medium` → `regular` (default), `large` → `huge`                                                    |
  | progress-arc                               | `size`       | `medium` → `regular` (default), `large` → `huge`                                                    |
  
  Resized:
  
  - **avatar:** `medium` moves from 2.5rem (smaller than `regular`) to 3.5rem, between `regular` (3rem, still the default) and `big` (4rem).
  - **fab:** `medium` moves from 3.25rem (smaller than `regular`) to 4.25rem, above `regular` (3.75rem, still the default).
  - **input, select, number, password, autocomplete, countries, tag-input, timepicker, timezonepicker, emoji-picker:** the default is now `regular` (was `medium`), so a default field is 2.5rem tall and lines up with a default `<loomi-button>`. Set `size="medium"` for the previous 2.75rem height. emoji-picker's `big` trigger is now 3rem, matching the other controls.
  
  Types: every size property is typed with the new `LoomiSize` export from `@loomidev/core` (so custom-elements.json and editor autocomplete show the same list everywhere), and the per-component size types are removed: `LoomiAutocompleteSize`, `LoomiAvatarSize`, `LoomiBellSize`, `LoomiButtonSize`, `LoomiButtonGroupSize`, `LoomiCardSize`, `LoomiColorpickerSize`, `LoomiCountriesSize`, `LoomiDatepickerSize`, `LoomiDrawerSize`, `LoomiEmojiPickerSize`, `LoomiEmptyImageSize`, `LoomiFabSize`, `LoomiInputSize`, `LoomiModalSize`, `LoomiNumberSize`, `LoomiPasswordSize`, `LoomiProgressStepSize`, `LoomiRatingSize`, `LoomiSelectSize`, `LoomiSideNavIconSize`, `LoomiSpinnerSize`, `LoomiSplitButtonSize`, `LoomiTagInputSize`, `LoomiTimezonepickerSize`. Use `LoomiSize` instead.
  
  New in `@loomidev/core`: `LOOMI_SIZES`, `LoomiSize`, `isLoomiSize`, `LOOMI_DEFAULT_SIZE`, `LOOMI_CONTROL_SIZES`, `resolveLoomiSize` and `LoomiSizeSupport`. Each sized component declares the names it supports in a static `supportedSizes` map. See the "Sizing" section of the core README.

### Patch Changes

- Updated dependencies [661d4c0]
  - @loomidev/progress@0.8.0

## 0.7.0

### Patch Changes

- @loomidev/progress@0.7.0

## 0.6.0

### Minor Changes

- fd109c2: `<loomi-progress-steps>` and `<loomi-progress-step>` gain a `variant` attribute: `circle`
  (default) renders the numbered/checkmark markers inside a bordered card with chevron
  separators between horizontal steps, and `bar` renders a colored segment above each
  step's label with no marker or connector, for a more compact wizard-style header.
- fd109c2: Add interactive progress step content, navigation methods, and optional form and asynchronous validation. Block forward navigation when the current step has an error.

### Patch Changes

- fd109c2: Use full-height neutral chevron dividers and a compact bordered frame for horizontal circle progress steps.
- fd109c2: Keep horizontal progress step markers and labels aligned when surrounding page styles add margins between elements.
  
  Center vertical connector lines beneath step markers and align additional content with the labels in both sizes.
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/progress@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [450d1d3]
- Updated dependencies [5c97138]
- Updated dependencies [7227978]
  - @loomidev/progress@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/progress@0.4.1

## 0.4.0

### Patch Changes

- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/progress@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/progress@0.3.0

## 0.2.0

### Minor Changes

- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.

### Patch Changes

- Updated dependencies [fe159c4]
- Updated dependencies [a0c78bd]
- Updated dependencies [505ea39]
  - @loomidev/progress@0.2.0
