# @loomidev/react-types

## 1.8.1

### Patch Changes

- @loomidev/components@1.8.1
  - @loomidev/core@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
  - @loomidev/core@1.8.0
  - @loomidev/components@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0
  - @loomidev/components@1.7.0

## 1.6.0

### Patch Changes

- Updated dependencies [8ab0692]
- Updated dependencies [8f3b9ff]
  - @loomidev/core@1.6.0
  - @loomidev/components@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/components@1.5.0
  - @loomidev/core@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/components@1.4.2
  - @loomidev/core@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/components@1.4.1

## 1.4.0

### Minor Changes

- 579f4b3: Add `<loomi-code-block>` for displaying source code. It highlights HTML, Astro, CSS, JavaScript, TypeScript, JSON, PHP, Bash, SQL, Python, YAML and diffs without a third-party highlighter, and takes a `highlighter` function if you'd rather use Prism or Shiki. It has a header with the filename, language and a copy button, plus `line-numbers`, `highlight-lines="2,4-6"` and `wrap`. Colors come from the theme, so they follow dark mode.

### Patch Changes

- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
  - @loomidev/components@1.4.0
  - @loomidev/core@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
  - @loomidev/core@1.3.2
  - @loomidev/components@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/components@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies [e276c15]
  - @loomidev/core@1.3.0
  - @loomidev/components@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies [d981db2]
  - @loomidev/core@1.2.0
  - @loomidev/components@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/components@1.1.0
  - @loomidev/core@1.1.0

## 1.0.0

### Patch Changes

- Updated dependencies [c2403f9]
- Updated dependencies [c50fb32]
- Updated dependencies [ce3b7a4]
- Updated dependencies [82a1093]
  - @loomidev/core@1.0.0
  - @loomidev/components@1.0.0

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0
  - @loomidev/components@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [0eb3327]
  - @loomidev/core@0.17.0
  - @loomidev/components@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/components@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/components@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/components@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [3fed1a7]
  - @loomidev/core@0.13.0
  - @loomidev/components@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [b16e5be]
  - @loomidev/core@0.12.0
  - @loomidev/components@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
  - @loomidev/components@0.11.0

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
- Updated dependencies [a0482d2]
- Updated dependencies [92bd99d]
- Updated dependencies [9f5d56f]
- Updated dependencies [29cce36]
  - @loomidev/components@0.10.0
  - @loomidev/core@0.10.0

## 0.9.0

### Patch Changes

- @loomidev/components@0.9.0
  - @loomidev/core@0.9.0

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
- Updated dependencies [d48fb64]
  - @loomidev/core@0.8.0
  - @loomidev/components@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
  - @loomidev/core@0.7.0
  - @loomidev/components@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/core@0.6.0
  - @loomidev/components@0.6.0

## 0.5.0

### Minor Changes

- ec8801a: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.

### Patch Changes

- Updated dependencies [450d1d3]
- Updated dependencies [d3bc58c]
- Updated dependencies [d3069e0]
- Updated dependencies [742f156]
- Updated dependencies [d3069e0]
  - @loomidev/core@0.5.0
  - @loomidev/components@0.5.0

## 0.4.1

### Patch Changes

- bdc6c10: Bring `@loomidev/react` and `@loomidev/react-types` onto the shared version line. They were
  left out of the changesets `fixed` group, so they versioned independently and sat at 0.1.0
  while the other 86 packages moved to 0.4.0. They are in the group now, and this release
  pulls every package to the same version.
  - @loomidev/components@0.4.1
  - @loomidev/core@0.4.1

## 0.1.0

### Minor Changes

- 9344aad: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.

### Patch Changes

- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/core@0.4.0
  - @loomidev/components@0.4.0
