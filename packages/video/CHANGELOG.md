# @loomidev/video

## 1.8.1

### Patch Changes

- @loomidev/button@1.8.1
  - @loomidev/core@1.8.1
  - @loomidev/icon@1.8.1
  - @loomidev/icons@1.8.1
  - @loomidev/slider@1.8.1
  - @loomidev/spinner@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [3d24960]
- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
  - @loomidev/button@1.8.0
  - @loomidev/core@1.8.0
  - @loomidev/icon@1.8.0
  - @loomidev/icons@1.8.0
  - @loomidev/slider@1.8.0
  - @loomidev/spinner@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0
  - @loomidev/slider@1.7.0
  - @loomidev/button@1.7.0
  - @loomidev/icon@1.7.0
  - @loomidev/icons@1.7.0
  - @loomidev/spinner@1.7.0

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
  - @loomidev/slider@1.6.0
  - @loomidev/spinner@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/button@1.5.0
  - @loomidev/core@1.5.0
  - @loomidev/icon@1.5.0
  - @loomidev/icons@1.5.0
  - @loomidev/slider@1.5.0
  - @loomidev/spinner@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/button@1.4.2
  - @loomidev/core@1.4.2
  - @loomidev/icon@1.4.2
  - @loomidev/icons@1.4.2
  - @loomidev/slider@1.4.2
  - @loomidev/spinner@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/button@1.4.1
  - @loomidev/icon@1.4.1
  - @loomidev/icons@1.4.1
  - @loomidev/slider@1.4.1
  - @loomidev/spinner@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
- Updated dependencies [2c5db29]
  - @loomidev/core@1.4.0
  - @loomidev/button@1.4.0
  - @loomidev/spinner@1.4.0
  - @loomidev/icons@1.4.0
  - @loomidev/icon@1.4.0
  - @loomidev/slider@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
  - @loomidev/core@1.3.2
  - @loomidev/button@1.3.2
  - @loomidev/icon@1.3.2
  - @loomidev/icons@1.3.2
  - @loomidev/slider@1.3.2
  - @loomidev/spinner@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/button@1.3.1
  - @loomidev/icon@1.3.1
  - @loomidev/icons@1.3.1
  - @loomidev/slider@1.3.1
  - @loomidev/spinner@1.3.1

## 1.3.0

### Patch Changes

- 34b2e1f: Icons that components draw themselves, such as the close button in `<loomi-drawer>` and `<loomi-modal>`, are now built in: they show on first paint, in server-rendered HTML and with `@loomidev/icons/manual`. The manual entry logs each missing icon name once.
  
  `@loomidev/ssr/hydrate` replaces `@lit-labs/ssr-client/lit-element-hydrate-support.js`. With it, a value a script changes between a component loading and hydrating is shown, not just sent with the form.
- Updated dependencies [34b2e1f]
- Updated dependencies [e276c15]
- Updated dependencies [34b2e1f]
  - @loomidev/button@1.3.0
  - @loomidev/core@1.3.0
  - @loomidev/icons@1.3.0
  - @loomidev/icon@1.3.0
  - @loomidev/slider@1.3.0
  - @loomidev/spinner@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies [d981db2]
  - @loomidev/button@1.2.0
  - @loomidev/core@1.2.0
  - @loomidev/icon@1.2.0
  - @loomidev/slider@1.2.0
  - @loomidev/spinner@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/button@1.1.0
  - @loomidev/core@1.1.0
  - @loomidev/icon@1.1.0
  - @loomidev/slider@1.1.0
  - @loomidev/spinner@1.1.0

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
- Updated dependencies [ecb0fb6]
- Updated dependencies [c2403f9]
- Updated dependencies [c50fb32]
- Updated dependencies [ce3b7a4]
- Updated dependencies [82a1093]
  - @loomidev/slider@1.0.0
  - @loomidev/core@1.0.0
  - @loomidev/button@1.0.0
  - @loomidev/icon@1.0.0
  - @loomidev/spinner@1.0.0

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0
  - @loomidev/button@0.18.0
  - @loomidev/icon@0.18.0
  - @loomidev/slider@0.18.0
  - @loomidev/spinner@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [0eb3327]
  - @loomidev/core@0.17.0
  - @loomidev/slider@0.17.0
  - @loomidev/button@0.17.0
  - @loomidev/icon@0.17.0
  - @loomidev/spinner@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/button@0.16.0
  - @loomidev/icon@0.16.0
  - @loomidev/slider@0.16.0
  - @loomidev/spinner@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/button@0.15.0
  - @loomidev/icon@0.15.0
  - @loomidev/slider@0.15.0
  - @loomidev/spinner@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/button@0.14.0
  - @loomidev/icon@0.14.0
  - @loomidev/slider@0.14.0
  - @loomidev/spinner@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [3fed1a7]
  - @loomidev/core@0.13.0
  - @loomidev/button@0.13.0
  - @loomidev/icon@0.13.0
  - @loomidev/slider@0.13.0
  - @loomidev/spinner@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [b16e5be]
  - @loomidev/core@0.12.0
  - @loomidev/button@0.12.0
  - @loomidev/icon@0.12.0
  - @loomidev/slider@0.12.0
  - @loomidev/spinner@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
  - @loomidev/button@0.11.0
  - @loomidev/icon@0.11.0
  - @loomidev/slider@0.11.0
  - @loomidev/spinner@0.11.0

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
  - @loomidev/slider@0.10.0
  - @loomidev/spinner@0.10.0

## 0.9.0

### Patch Changes

- Updated dependencies [f46f84a]
- Updated dependencies [3bae883]
  - @loomidev/button@0.9.0
  - @loomidev/core@0.9.0
  - @loomidev/icon@0.9.0
  - @loomidev/slider@0.9.0
  - @loomidev/spinner@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [661d4c0]
- Updated dependencies [d48fb64]
  - @loomidev/core@0.8.0
  - @loomidev/button@0.8.0
  - @loomidev/spinner@0.8.0
  - @loomidev/icon@0.8.0
  - @loomidev/slider@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
  - @loomidev/core@0.7.0
  - @loomidev/button@0.7.0
  - @loomidev/icon@0.7.0
  - @loomidev/slider@0.7.0
  - @loomidev/spinner@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/button@0.6.0
  - @loomidev/core@0.6.0
  - @loomidev/icon@0.6.0
  - @loomidev/slider@0.6.0
  - @loomidev/spinner@0.6.0

## 0.5.0

### Minor Changes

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

- 2bc1027: `<loomi-video>` no longer renders twice on first paint. It kept a `mediaReady` flag whose
  only job was to force a second pass so the picture-in-picture check could see the internal
  `<video>`; PiP support is a property of the browser, so it is now read from
  `HTMLVideoElement.prototype` and the control bar gets the button on the first render
  instead of growing one a frame later. The redundant volume read-back is gone too, and the
  one piece of state that genuinely depends on the rendered DOM — the subtitle track list —
  is read just after the update cycle rather than inside it.
- Updated dependencies [450d1d3]
- Updated dependencies [d3bc58c]
- Updated dependencies [450d1d3]
- Updated dependencies [ec8801a]
- Updated dependencies [ec8801a]
- Updated dependencies [7227978]
- Updated dependencies [742f156]
  - @loomidev/button@0.5.0
  - @loomidev/core@0.5.0
  - @loomidev/slider@0.5.0
  - @loomidev/icon@0.5.0
  - @loomidev/spinner@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/button@0.4.1
- @loomidev/core@0.4.1
- @loomidev/icon@0.4.1
- @loomidev/slider@0.4.1
- @loomidev/spinner@0.4.1

## 0.4.0

### Minor Changes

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

- 9344aad: `<loomi-video>` no longer renders twice on first paint. It kept a `mediaReady` flag whose
  only job was to force a second pass so the picture-in-picture check could see the internal
  `<video>`; PiP support is a property of the browser, so it is now read from
  `HTMLVideoElement.prototype` and the control bar gets the button on the first render
  instead of growing one a frame later. The redundant volume read-back is gone too, and the
  one piece of state that genuinely depends on the rendered DOM — the subtitle track list —
  is read just after the update cycle rather than inside it.
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/button@0.4.0
  - @loomidev/core@0.4.0
  - @loomidev/slider@0.4.0
  - @loomidev/icon@0.4.0
  - @loomidev/spinner@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/button@0.3.0
- @loomidev/core@0.3.0
- @loomidev/icon@0.3.0
- @loomidev/slider@0.3.0
- @loomidev/spinner@0.3.0

## 0.2.0

### Minor Changes

- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.

- f954123: Add `<loomi-video>`, a themeable wrapper around the native `<video>` element. Renders the
  browser's real media element under the hood and layers a themed control bar on top —
  built from `@loomidev/button` and `@loomidev/slider` — with a circular play button, seek
  and volume sliders, captions menu, picture-in-picture, and fullscreen support. Without the
  `controls` attribute it's a bare, unstyled passthrough; with it, it adds loading/error
  overlays, a click-to-play poster overlay, full keyboard shortcuts, and a `controls` slot
  for fully custom markup. `<source>`/`<track>` children are forwarded onto the internal
  `<video>` element for multi-format fallback and subtitle/caption tracks.

### Patch Changes

- Updated dependencies [49b905b]
- Updated dependencies [697386a]
- Updated dependencies [0b73a79]
- Updated dependencies [697386a]
- Updated dependencies [7d35f2f]
- Updated dependencies [8f0bc31]
- Updated dependencies [fe159c4]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [505ea39]
- Updated dependencies [e931227]
- Updated dependencies [697386a]
- Updated dependencies [e1e36b7]
  - @loomidev/button@0.2.0
  - @loomidev/core@0.2.0
  - @loomidev/icon@0.2.0
  - @loomidev/slider@0.2.0
  - @loomidev/spinner@0.2.0
