# @loomidev/modal

## 1.8.1

### Patch Changes

- @loomidev/button@1.8.1
  - @loomidev/core@1.8.1
  - @loomidev/icon@1.8.1
  - @loomidev/icons@1.8.1

## 1.8.0

### Minor Changes

- 3d24960: Enter in a field submits a modal's linked form, however many fields it has. New `title` and `body` parts and `--loomi-modal-title-gap`, with more room under the title by default. A modal now opens at the top instead of scrolling to its first focusable control.

### Patch Changes

- Updated dependencies [3d24960]
- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
  - @loomidev/button@1.8.0
  - @loomidev/core@1.8.0
  - @loomidev/icon@1.8.0
  - @loomidev/icons@1.8.0

## 1.7.0

### Minor Changes

- 830d1cf: Escape closes one layer at a time. With a select, autocomplete or other popup open inside a modal or drawer, Escape now closes just that popup and leaves the modal open. Fields mark the Escape they use (`preventDefault()`), and modals and drawers ignore an Escape that is already marked.
  
  Modal: `open` in the markup opens the modal as soon as it loads, the same way `show()` does. A new `form` attribute names a form by id: OK checks that form is valid, keeps the modal open while it isn't, then submits it.
  
  Autocomplete: options can be written as `<option>` children (with `data-description` and `data-image`), and the list follows changes to them. A new `strict` attribute only accepts an option from the list. The README now documents `name` and what is submitted: the picked option's value, or the typed text.
  
  Theme switcher: a new `preload.js` classic script applies the saved theme before first paint, so dark pages no longer flash light. The same code is exported as `themePreloadScript`, and the storage key and values are documented, with the key exported as `LOOMI_THEME_STORAGE_KEY`.
  
  Checkcards: the README shows how to lay cards out in a grid.

### Patch Changes

- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0
  - @loomidev/button@1.7.0
  - @loomidev/icon@1.7.0
  - @loomidev/icons@1.7.0

## 1.6.0

### Patch Changes

- 8ab0692: A `required` datepicker or autocomplete now stops its form from being submitted while it's empty, as other form controls already did. The datepicker shows the invalid state once you close it without choosing a date, or when the form is checked.
  
  Remembering layouts no longer fails in a sandboxed iframe, where the browser blocks storage. This affected resizable panels and floating panels with `auto-save-id`, and the data grid's `statePersistenceModule`. They now work there without remembering anything.
  
  Calling `show()` twice on a lightbox image no longer leaves the page unable to scroll after it closes.
  
  Tab now moves between Loomi form controls inside a modal or drawer. Before, pressing Tab in a `loomi-input` jumped back to the first control. Core exports the `collectTabbable` helper the two now share.
  
  In a searchable select, countries or timezone picker, Space types a space in the search box instead of choosing the highlighted option.
  
  Calendar fixes:
  - Next and previous month from the 29th, 30th or 31st no longer skip a month (January 31 now goes to February 28).
  - The view shortcuts (D, W, M, A, R, T and the arrow keys) no longer fire with Ctrl, Cmd or Alt held, so browser shortcuts such as Cmd+R work again.
  - Dragging an event in the resource view moves it again.
  - Editing an event keeps each existing guest's reply and avatar instead of resetting everyone to "awaiting".
  
  In a table whose rows have no `id`, the checked rows stay the same after sorting. Before, `selectedRows` could return a different row. Sortable headers can now be reached with Tab, sorted with Enter or Space, and report their order to screen readers with `aria-sort`.
  
  A video moved to another place in the page keeps its source and working controls. Before, it went blank and stopped responding.
  
  The data grid's CSV export now puts a `'` in front of cells starting with `=`, `+`, `-` or `@`, so a spreadsheet opening the file shows them as text instead of running them as formulas. Plain numbers such as `-5` are unchanged.
- Updated dependencies [8ab0692]
- Updated dependencies [8f3b9ff]
  - @loomidev/core@1.6.0
  - @loomidev/button@1.6.0
  - @loomidev/icon@1.6.0
  - @loomidev/icons@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/button@1.5.0
  - @loomidev/core@1.5.0
  - @loomidev/icon@1.5.0
  - @loomidev/icons@1.5.0

## 1.4.2

### Patch Changes

- 37cf31e: Cancel now closes a modal that has `close-after-action="false"`. The setting only keeps the modal open after OK, so you no longer need a `loomi-cancel` handler just to close it.
- @loomidev/button@1.4.2
  - @loomidev/core@1.4.2
  - @loomidev/icon@1.4.2
  - @loomidev/icons@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/button@1.4.1
  - @loomidev/icon@1.4.1
  - @loomidev/icons@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
- Updated dependencies [2c5db29]
  - @loomidev/core@1.4.0
  - @loomidev/button@1.4.0
  - @loomidev/icons@1.4.0
  - @loomidev/icon@1.4.0

## 1.3.2

### Patch Changes

- 3dc2104: The modal's footer buttons are now exposed as the `ok-button` and `cancel-button` parts, so `loomi-modal::part(ok-button)` can style or theme them on their own. The README also explains that button variables set on `:root` reach the modal's buttons, and a rule on `loomi-button` doesn't.
- Updated dependencies [db66329]
  - @loomidev/core@1.3.2
  - @loomidev/button@1.3.2
  - @loomidev/icon@1.3.2
  - @loomidev/icons@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/button@1.3.1
  - @loomidev/icon@1.3.1
  - @loomidev/icons@1.3.1

## 1.3.0

### Minor Changes

- 34b2e1f: `<loomi-table>` has a public `page` property and attribute, so an app can go to a page, for example back to 1 when a filter outside the table changes. `--loomi-option-hover-bg` and `--loomi-option-hover-fg` set the colours of the highlighted row in selects, menus and picker lists without changing the theme's primary colours, with `--loomi-option-destructive-hover-bg` and `--loomi-option-destructive-hover-fg` for destructive menu items. `--loomi-button-bg`, `--loomi-button-fg` and `--loomi-button-hover` set the colours of solid buttons that have no `color`, including the OK button in a plain `<loomi-modal>`.

### Patch Changes

- e276c15: - Table: `clickable` rows are focusable and fire `loomi-row-click` on Enter or Space. New `rowHref` links each row (cancelable through `loomi-row-click`, which now carries `href`).
  - Modal: closes and is removed when the place it came from leaves the page while it's open, so it no longer sits over the next route with scrolling locked. `OverlayReparent` takes an `onOriginGone` callback for this.
  - Map: tiles now cover the whole visible drawing, not just the viewBox. New `bounds`, `padding` and `max-tile-zoom`. Selectable regions are one tab stop, with arrow keys, Home and End between them.
- 34b2e1f: Icons that components draw themselves, such as the close button in `<loomi-drawer>` and `<loomi-modal>`, are now built in: they show on first paint, in server-rendered HTML and with `@loomidev/icons/manual`. The manual entry logs each missing icon name once.
  
  `@loomidev/ssr/hydrate` replaces `@lit-labs/ssr-client/lit-element-hydrate-support.js`. With it, a value a script changes between a component loading and hydrating is shown, not just sent with the form.
- Updated dependencies [34b2e1f]
- Updated dependencies [e276c15]
- Updated dependencies [34b2e1f]
  - @loomidev/button@1.3.0
  - @loomidev/core@1.3.0
  - @loomidev/icons@1.3.0
  - @loomidev/icon@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies [d981db2]
  - @loomidev/button@1.2.0
  - @loomidev/core@1.2.0
  - @loomidev/icon@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/button@1.1.0
  - @loomidev/core@1.1.0
  - @loomidev/icon@1.1.0

## 1.0.0

### Patch Changes

- c50fb32: The rest of the gaps found while building an app with LoomiUI.
  
  New packages:
  
  - `loomi-navbar`: a site header with brand, links and actions that collapses into a drawer.
  - `loomi-map`: shades regions from GeoJSON or TopoJSON by value, and draws boundaries, optionally over map tiles.
  - `@loomidev/ssr`: `renderLoomiInHtml(html)` server-renders the `<loomi-*>` elements in a page, with Astro and Vite adapters. The palette is written once per page, and styles can be moved into shared files.
  
  New options:
  
  - `loomi-side-nav`: `header` and `footer` slots, `badge` on items, `<loomi-side-nav-group>`, `label-visible`, and `mobile="drawer"`.
  - `loomi-chart`: `orientation="horizontal"` for bars, plus `value-format` and `locale`. Values now have thousands separators by default.
  - `loomi-filter-builder`: `between`, `in` and `notIn` operators, and `min`, `max` and `single` on fields. Number, date and select fields offer the new operators by default, and their rule values are arrays.
  - `loomi-table`: `columns` takes the same column objects as `loomi-data-grid`.
  - `loomi-data-grid`: cells can be written as `<template slot="cell-KEY">`, or returned as an HTML string with `html: true`.
  - `@loomidev/components/data-grid/modules/*` exposes the data-grid modules.
  - `@loomidev/theme`: `ramps.css` and `loomi theme --primary "#0E7C66"` derive a palette from one brand color.
  - `@loomidev/icons`: `@loomidev/icons/manual` leaves out the lazy loader table, and `@loomidev/icons/svg` returns Heroicons as SVG strings.
  - `loomi-date-range-picker`: `locale`.
  
  Fixes:
  
  - Built-in text that was hard-coded in English can now be translated.
  - Server-rendered components no longer show twice when Lit's hydration support loads too late.
  - `loomi-filter-builder` selects show each rule's actual field, operator and value.
  - The `./loomi-*.js` entry points of calendar, command-palette, date-range-picker and filter-builder resolve.
  - `loomi-side-nav` names its `<nav>` and no longer adds an extra `<aside>` landmark.
  - `loomi-filter-builder`, `loomi-chat-window` and `loomi-calendar` no longer add a page-level banner landmark.
  - React's `Modal` has an `onLoomiCancel` prop.
- Updated dependencies [c2403f9]
- Updated dependencies [c50fb32]
- Updated dependencies [ce3b7a4]
- Updated dependencies [82a1093]
  - @loomidev/core@1.0.0
  - @loomidev/button@1.0.0
  - @loomidev/icon@1.0.0

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0
  - @loomidev/button@0.18.0
  - @loomidev/icon@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [0eb3327]
  - @loomidev/core@0.17.0
  - @loomidev/button@0.17.0
  - @loomidev/icon@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/button@0.16.0
  - @loomidev/icon@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/button@0.15.0
  - @loomidev/icon@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/button@0.14.0
  - @loomidev/icon@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [3fed1a7]
  - @loomidev/core@0.13.0
  - @loomidev/button@0.13.0
  - @loomidev/icon@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [b16e5be]
  - @loomidev/core@0.12.0
  - @loomidev/button@0.12.0
  - @loomidev/icon@0.12.0

## 0.11.0

### Minor Changes

- 367ff79: New `loomiConfirm()` helper, a promise-based counterpart to `window.confirm()` (also available as `window.loomiConfirm`). It resolves `true` only when OK is clicked, and `false` for Cancel, Escape, a backdrop click or the close icon. One modal is reused, and calls made while a dialog is open are queued and shown in order.

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
  - @loomidev/button@0.11.0
  - @loomidev/icon@0.11.0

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
  - @loomidev/button@0.10.0
  - @loomidev/core@0.10.0
  - @loomidev/icon@0.10.0

## 0.9.0

### Patch Changes

- Updated dependencies [f46f84a]
- Updated dependencies [3bae883]
  - @loomidev/button@0.9.0
  - @loomidev/core@0.9.0
  - @loomidev/icon@0.9.0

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
  - @loomidev/button@0.8.0
  - @loomidev/icon@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
  - @loomidev/core@0.7.0
  - @loomidev/button@0.7.0
  - @loomidev/icon@0.7.0

## 0.6.0

### Patch Changes

- fd109c2: A modal with a close icon now has equal padding on both sides; only the title (or the first line of body when there is no title) makes room for the close button.
- fd109c2: Long modal content now scrolls inside the dialog body, so the close button and the footer stay pinned instead of scrolling away with the content.
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/button@0.6.0
  - @loomidev/core@0.6.0
  - @loomidev/icon@0.6.0

## 0.5.0

### Minor Changes

- 450d1d3: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- Updated dependencies [450d1d3]
- Updated dependencies [d3bc58c]
- Updated dependencies [ec8801a]
- Updated dependencies [7227978]
- Updated dependencies [742f156]
  - @loomidev/button@0.5.0
  - @loomidev/core@0.5.0
  - @loomidev/icon@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/button@0.4.1
- @loomidev/core@0.4.1
- @loomidev/icon@0.4.1

## 0.4.0

### Minor Changes

- 9344aad: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/button@0.4.0
  - @loomidev/core@0.4.0
  - @loomidev/icon@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/button@0.3.0
- @loomidev/core@0.3.0
- @loomidev/icon@0.3.0

## 0.2.0

### Minor Changes

- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.

- 0b97dfb: Add an `icon-source` attribute to `<loomi-modal>`, letting the `icon` attribute pull from
  `heroicons` (default), `iconsax`, or `untitledui` — matching `<loomi-icon>`'s own `source`
  attribute.
- 697386a: Overlays now animate _out_ as well as in. They already faded and rose into view, then
  vanished instantly — an entrance with no exit reads as no animation at all.

  `@loomidev/core` gains the reverse keyframes (`loomi-fade-out`, `loomi-drop-out`,
  `loomi-rise-out`) alongside the existing entrances, and `onExitAnimationEnd(el, done)`,
  which keeps an element rendered — and, for a popover, still in the top layer — until its
  exit has played. It is backed by a timer, so `done` always fires even if the element ends
  up with no animation, and it returns a cancel function so an overlay reopened mid-close
  drops the pending exit instead of hiding itself a moment later.

  `<loomi-dropmenu>` (panel and submenus), `<loomi-modal>` (backdrop and dialog),
  `<loomi-split-button>` and `<loomi-context-menu>`'s submenus all use it. Panels play the
  reverse of whichever entrance they used, so one that flipped above its trigger sinks back
  down rather than rising away from it, and a closing panel stops taking pointer events so a
  click can't land on something that is leaving.

  Everything observable is still released synchronously when the close is requested — `open`
  / `isOpen`, the `close` event, focus restoration, the scroll lock, and every listener — so
  only the visuals wait. Two consequences worth knowing when asserting on the DOM straight
  after a close: the panel keeps its `open` class (plus a new `closing` class) until the
  animation ends, and `<loomi-modal>` returns to its original DOM position when the exit
  finishes rather than immediately, since moving a node cancels the animation running on it.
  Setting `modal.open = false` directly still closes instantly; `hide()` is what animates.

### Patch Changes

- 505ea39: Replace raw gray ramps and `#ffffff` fallbacks with semantic Loomi surface, border, and
  on-primary text tokens so components respect dark mode and theme overrides consistently.
- e1e36b7: Make corner radius and control density themeable from `:root`, closing the gap where a
  downloaded theme could recolor components but couldn't reshape them.

  `@loomidev/theme` now ships four public token slots (defaults preserve current rendering
  exactly, so this is additive — no visual change unless you override them):

  - `--loomi-control-radius` (default `0.5rem`) — inputs, selects, buttons, checkbox, tag,
    tabs, pagination, pin, and every field-style control.
  - `--loomi-panel-radius` (default `0.875rem`) — cards, modals, popovers, menus, dropdown
    panels, tables, notifications, statistic/checkcards.
  - `--loomi-pill-radius` (default `9999px`) — pill/`radius="full"` shapes and pill tags.
  - `--loomi-density` (default `1`) — a unitless multiplier scaling control height and
    horizontal padding together (font size stays fixed), e.g. `:root { --loomi-density: 0.85 }`
    for a compact UI. Composes with the per-`size` presets rather than replacing them.

  Precedence is per-instance attribute → `:root` theme override → built-in default: an
  explicit `radius="full"`/`size="small"` still wins over a global token, while the _default_
  preset now defers to the theme. `<loomi-button>`'s `radius` attribute is reimplemented on
  top of `--loomi-control-radius`/`--loomi-pill-radius` instead of fixed Tailwind classes;
  its markup API is unchanged. True geometry (circular avatars, spinners, toggles, chart/QR/
  credit-card art) is intentionally left fixed and does not read these tokens.

- Updated dependencies [49b905b]
- Updated dependencies [697386a]
- Updated dependencies [0b73a79]
- Updated dependencies [697386a]
- Updated dependencies [7d35f2f]
- Updated dependencies [8f0bc31]
- Updated dependencies [fe159c4]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [e931227]
- Updated dependencies [697386a]
- Updated dependencies [e1e36b7]
  - @loomidev/button@0.2.0
  - @loomidev/core@0.2.0
  - @loomidev/icon@0.2.0
