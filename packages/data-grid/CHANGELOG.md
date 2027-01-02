# @loomidev/data-grid

## 1.8.1

### Patch Changes

- @loomidev/chart@1.8.1
  - @loomidev/core@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
  - @loomidev/core@1.8.0
  - @loomidev/chart@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0
  - @loomidev/chart@1.7.0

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
- 8f3b9ff: Faint tags are readable in dark mode. Their light tint and dark text stayed the same on a dark page; they now use a dark tint with light text. Chips in tag inputs, icon badges and checkcards that use the same soft colours change the same way. Light mode is unchanged.
  
  New `--loomi-page-*` tokens for your own page CSS: `--loomi-page-text`, `--loomi-page-text-secondary`, `--loomi-page-text-muted`, `--loomi-page-text-faint`, `--loomi-page-surface`, `--loomi-page-surface-muted`, `--loomi-page-border` and `--loomi-page-border-subtle`. Unlike raw ramp steps such as `--loomi-gray-600`, they switch with dark mode. They are in the theme's `defaults.css`, which page CSS already imports to use the ramp steps.
  
  The theme, core, table, data grid and autocomplete READMEs now cover the page tokens, `collectTabbable`, keyboard sorting, the CSV formula guard and `required`.
- Updated dependencies [8ab0692]
- Updated dependencies [8f3b9ff]
  - @loomidev/core@1.6.0
  - @loomidev/chart@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/chart@1.5.0
  - @loomidev/core@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/chart@1.4.2
  - @loomidev/core@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/chart@1.4.1

## 1.4.0

### Patch Changes

- 10d9d17: Coloured text, selected items and faint alerts are now readable in dark mode. Text in the primary or error colour is lighter on dark surfaces, and selected items get a dark tint instead of a near-white one. Light mode looks the same.
- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
  - @loomidev/core@1.4.0
  - @loomidev/chart@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
  - @loomidev/core@1.3.2
  - @loomidev/chart@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/chart@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies [e276c15]
  - @loomidev/core@1.3.0
  - @loomidev/chart@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies [d981db2]
  - @loomidev/core@1.2.0
  - @loomidev/chart@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies [76e379f]
  - @loomidev/chart@1.1.0
  - @loomidev/core@1.1.0

## 1.0.0

### Minor Changes

- ecb0fb6: API additions from gaps found while building an app with LoomiUI:
  
  - `loomi-datepicker`: a `value` attribute sets the initial date, like `<input value>`. `selected-value` still works but is deprecated.
  - `showLoomiNotification()` also accepts an options object: `showLoomiNotification({ title, message, type, dismissIn, name })`.
  - `loomi-progress-steps`: `interactive` (still default `true`) only applies when a step has content, so a plain status stepper is no longer clickable and has no empty panel.
  - `loomi-slider`: new `label`, `accessible-label`, `value-prefix`, `value-suffix` and `max-label`. The formatted value is also the handles' `aria-valuetext`.
  - `loomi-data-grid`: `rowHref` makes each row a real link; `loomi-row-action` now carries `source` (`pointer` or `keyboard`) and `href`, and is cancelable; new `row`, `cell` and `row-link` parts; links in cells use `--loomi-data-grid-link-color`.
- c2403f9: Fixes for gaps found while building an app with LoomiUI:
  
  - `loomi-data-grid`: the rows-per-page select now shows the actual `page-size`; new `page-size-options` attribute (comma-separated); footer text is translatable (`dataGrid.previous`, `next`, `pageOf`, `rowCount`, `pageSizeOption`).
  - `loomi-tabs`: changing a tab's `active`, `label`, `icon`, `disabled` or `url` after first render now updates the heading bar, so frameworks can patch tabs in place.
  - `loomi-statistic`: no longer renders twice on first update.
  - `loomi-checkbox`, `loomi-radio`, `loomi-toggle`: the error message sits under the control instead of beside a long label.
  - Theme: `--loomi-font-sans` set on `:root` now reaches every component.
  - `@loomidev/icons`: under the `node` export condition (SSR), every Heroicon is registered up front, so named icons appear in server-rendered HTML.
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

### Patch Changes

- Updated dependencies [c2403f9]
- Updated dependencies [c50fb32]
- Updated dependencies [ce3b7a4]
- Updated dependencies [82a1093]
  - @loomidev/core@1.0.0
  - @loomidev/chart@1.0.0

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0
  - @loomidev/chart@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [0eb3327]
  - @loomidev/core@0.17.0
  - @loomidev/chart@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/chart@0.16.0

## 0.15.0

### Minor Changes

- 134784c: Columns can now configure their always-open input: `inputType`, `inputMode`, `placeholder` and `autocomplete`, plus `invalid(row)` (sets `aria-invalid` and an invalid look) and `cellClass(row)` callbacks. The input is exposed as the `cell-input` part (and `cell-input-invalid`), with `--loomi-data-grid-invalid-color` / `--loomi-data-grid-invalid-bg` to restyle the invalid state.

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/chart@0.15.0

## 0.14.0

### Minor Changes

- 9935d58: Add `inlineEditingModule({ mode: "always" })`: editable cells render their input permanently, Enter/ArrowDown/ArrowUp move between rows, and pasting multi-line or tab-separated text fills the cells below. New public `grid.focusCell(rowIndex, columnKey)` waits for render before focusing.
- edea592: On touch devices (`pointer: coarse`), form controls now render their text at 16px or more, so iOS Safari no longer zooms the page when a field takes focus. This covers every sized field (input, number, password, select, autocomplete, tag-input, datepicker, timepicker, countries, timezonepicker), the select, countries, timezone and emoji search boxes, textarea, otp, creditcard, filter-builder, command-palette, the chat composer, the text-editor surface and the data-grid's inputs and page-size select. Desktop sizes are unchanged. Pages can move the floor with `--loomi-control-touch-font-size` (default `1rem`). `<loomi-datepicker>` gains an `input` part for the displayed date.

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/chart@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [3fed1a7]
  - @loomidev/core@0.13.0
  - @loomidev/chart@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [b16e5be]
  - @loomidev/core@0.12.0
  - @loomidev/chart@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
  - @loomidev/chart@0.11.0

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
  - @loomidev/chart@0.10.0
  - @loomidev/core@0.10.0

## 0.9.0

### Patch Changes

- @loomidev/chart@0.9.0
  - @loomidev/core@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [661d4c0]
- Updated dependencies [d48fb64]
  - @loomidev/core@0.8.0
  - @loomidev/chart@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
  - @loomidev/core@0.7.0
  - @loomidev/chart@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/core@0.6.0
  - @loomidev/chart@0.6.0

## 0.5.0

### Minor Changes

- ae725e5: Bring the three components with bespoke keyboard interaction in line with the WAI-ARIA
  Authoring Practices.

  `<loomi-command-palette>` announced nothing as you arrowed through results: focus stays in
  the search field, so the highlighted option needs `aria-activedescendant`, which was
  absent. The field is now a `role="combobox"` wired to the listbox, options carry ids and
  sit outside the tab order, `Home`/`End` jump to the first and last enabled commands, `Tab`
  no longer escapes a dialog marked `aria-modal="true"`, and closing hands focus back to
  wherever it came from.

  `<loomi-context-menu>` supports `ArrowRight` to open a submenu and `ArrowLeft` to close it.
  Submenus were previously reachable by pointer only.

  `<loomi-data-grid>` marks its table `role="grid"` — arrow-key cell navigation makes it an
  interactive grid rather than a static table, and the two are announced differently.
  Sortable headers now expose `aria-sort` instead of conveying direction through a ▲/▼ glyph
  alone (that glyph is now `aria-hidden`), and selectable rows carry `aria-selected`.

- 742f156: Make the last five components with hardcoded English translatable. `<loomi-chat-window>`,
  `<loomi-command-palette>`, `<loomi-data-grid>`, `<loomi-filter-builder>` and `<loomi-video>`
  each gain a `locale` property and route their own copy through the translation table, with
  new `en` keys for all of it.

  The gap was worst for text a consumer could not reach: `aria-label` values baked into
  templates were fixed English with no way to override them, which left screen reader users
  of a non-English page hearing "Select all rows" and "Search commands" regardless of the
  locale. Visible defaults (`emptyTitle`, `placeholder`, `addLabel`, …) now resolve through
  `loomiDefaultText`, so they translate while still yielding to any value a consumer sets.

### Patch Changes

- 87c5d42: Document the events that were missing from the custom-elements manifests. The analyzer
  only sees `new CustomEvent("literal-name")`, so events dispatched through a helper or a
  template literal — all nine `<loomi-data-grid>` events, the three
  `<loomi-date-range-picker>` events, `loomi-command-query-change`, `loomi-filter-apply`,
  `loomi-reminder-create`, the `<loomi-chat-window>` attachment and recording events, and
  `<loomi-input>`'s affix events — never reached `custom-elements.json`, and so never
  reached the React wrappers either. They are now declared with `@fires` and generate typed
  `on*` callback props.

  `<loomi-empty-state>` documented a `loomi-action` event it never fires; its JSDoc now
  names the `action` event the component actually dispatches.

- Updated dependencies [450d1d3]
- Updated dependencies [d3bc58c]
- Updated dependencies [742f156]
  - @loomidev/core@0.5.0
  - @loomidev/chart@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/chart@0.4.1
- @loomidev/core@0.4.1

## 0.4.0

### Minor Changes

- 9344aad: Bring the three components with bespoke keyboard interaction in line with the WAI-ARIA
  Authoring Practices.

  `<loomi-command-palette>` announced nothing as you arrowed through results: focus stays in
  the search field, so the highlighted option needs `aria-activedescendant`, which was
  absent. The field is now a `role="combobox"` wired to the listbox, options carry ids and
  sit outside the tab order, `Home`/`End` jump to the first and last enabled commands, `Tab`
  no longer escapes a dialog marked `aria-modal="true"`, and closing hands focus back to
  wherever it came from.

  `<loomi-context-menu>` supports `ArrowRight` to open a submenu and `ArrowLeft` to close it.
  Submenus were previously reachable by pointer only.

  `<loomi-data-grid>` marks its table `role="grid"` — arrow-key cell navigation makes it an
  interactive grid rather than a static table, and the two are announced differently.
  Sortable headers now expose `aria-sort` instead of conveying direction through a ▲/▼ glyph
  alone (that glyph is now `aria-hidden`), and selectable rows carry `aria-selected`.

- 9344aad: Make the last five components with hardcoded English translatable. `<loomi-chat-window>`,
  `<loomi-command-palette>`, `<loomi-data-grid>`, `<loomi-filter-builder>` and `<loomi-video>`
  each gain a `locale` property and route their own copy through the translation table, with
  new `en` keys for all of it.

  The gap was worst for text a consumer could not reach: `aria-label` values baked into
  templates were fixed English with no way to override them, which left screen reader users
  of a non-English page hearing "Select all rows" and "Search commands" regardless of the
  locale. Visible defaults (`emptyTitle`, `placeholder`, `addLabel`, …) now resolve through
  `loomiDefaultText`, so they translate while still yielding to any value a consumer sets.

### Patch Changes

- 9344aad: Document the events that were missing from the custom-elements manifests. The analyzer
  only sees `new CustomEvent("literal-name")`, so events dispatched through a helper or a
  template literal — all nine `<loomi-data-grid>` events, the three
  `<loomi-date-range-picker>` events, `loomi-command-query-change`, `loomi-filter-apply`,
  `loomi-reminder-create`, the `<loomi-chat-window>` attachment and recording events, and
  `<loomi-input>`'s affix events — never reached `custom-elements.json`, and so never
  reached the React wrappers either. They are now declared with `@fires` and generate typed
  `on*` callback props.

  `<loomi-empty-state>` documented a `loomi-action` event it never fires; its JSDoc now
  names the `action` event the component actually dispatches.

- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/core@0.4.0
  - @loomidev/chart@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/chart@0.3.0
- @loomidev/core@0.3.0

## 0.2.0

### Minor Changes

- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.

### Patch Changes

- 505ea39: Replace raw gray ramps and `#ffffff` fallbacks with semantic Loomi surface, border, and
  on-primary text tokens so components respect dark mode and theme overrides consistently.
- 7350966: Fixed `<loomi-table>` and `<loomi-data-grid>`'s dark-mode heading/divider colors never
  actually applying. Both used `:host-context(.dark)` to swap in dark-aware tokens, but
  that selector has no Firefox support and isn't recognized by the build's CSS optimizer
  either, so the override silently never took effect in any browser. Both components now
  watch `.dark` on `<html>` in JS (via `watchDarkMode()` from `@loomidev/core`) and reflect
  it as an `.is-dark` class on themselves instead, matching the pattern `<loomi-button>`
  already uses.
- f954123: Update `<loomi-table>` and `<loomi-data-grid>` header background and row-divider colors to a warmer cream/tan tone in light mode (overridable via `--loomi-table-heading-bg`/`--loomi-table-divider` and `--loomi-data-grid-heading-bg`/`--loomi-data-grid-divider`). Dark mode is unaffected — it still falls back to the standard surface tokens.

  Also updates the card drop shadow to a subtler, closer-in style matching the same reference design: tightened on `<loomi-table>`'s `has-shadow` shell, and newly added to `<loomi-data-grid>`'s shell (which previously had none).

- Updated dependencies [697386a]
- Updated dependencies [0b73a79]
- Updated dependencies [697386a]
- Updated dependencies [fe159c4]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [505ea39]
- Updated dependencies [697386a]
- Updated dependencies [e1e36b7]
  - @loomidev/core@0.2.0
  - @loomidev/chart@0.2.0
