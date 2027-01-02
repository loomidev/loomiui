# @loomidev/calendar

## 1.8.1

### Patch Changes

- @loomidev/context-menu@1.8.1
  - @loomidev/core@1.8.1
  - @loomidev/datepicker@1.8.1
  - @loomidev/dropmenu@1.8.1
  - @loomidev/icons@1.8.1
  - @loomidev/input@1.8.1
  - @loomidev/modal@1.8.1
  - @loomidev/select@1.8.1
  - @loomidev/tag-input@1.8.1
  - @loomidev/textarea@1.8.1
  - @loomidev/timepicker@1.8.1
  - @loomidev/toggle@1.8.1
  - @loomidev/tooltip@1.8.1

## 1.8.0

### Minor Changes

- 3d24960: Events can have an `icon`, an `href`, and `done` and `late` looks. Events can come from markup, as a JSON `events` attribute or a JSON script child, and `parseCalendarEvents()` is exported. A read-only calendar no longer downloads its editing dialogs and fields; `loadCalendarEditors()` loads them ahead of time.

### Patch Changes

- Updated dependencies [be7ab1b]
- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
- Updated dependencies [3d24960]
- Updated dependencies [3d24960]
  - @loomidev/select@1.8.0
  - @loomidev/core@1.8.0
  - @loomidev/datepicker@1.8.0
  - @loomidev/modal@1.8.0
  - @loomidev/context-menu@1.8.0
  - @loomidev/dropmenu@1.8.0
  - @loomidev/icons@1.8.0
  - @loomidev/input@1.8.0
  - @loomidev/tag-input@1.8.0
  - @loomidev/textarea@1.8.0
  - @loomidev/timepicker@1.8.0
  - @loomidev/toggle@1.8.0
  - @loomidev/tooltip@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0
  - @loomidev/datepicker@1.7.0
  - @loomidev/input@1.7.0
  - @loomidev/select@1.7.0
  - @loomidev/tag-input@1.7.0
  - @loomidev/textarea@1.7.0
  - @loomidev/timepicker@1.7.0
  - @loomidev/toggle@1.7.0
  - @loomidev/modal@1.7.0
  - @loomidev/context-menu@1.7.0
  - @loomidev/dropmenu@1.7.0
  - @loomidev/icons@1.7.0
  - @loomidev/tooltip@1.7.0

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
  - @loomidev/datepicker@1.6.0
  - @loomidev/core@1.6.0
  - @loomidev/modal@1.6.0
  - @loomidev/select@1.6.0
  - @loomidev/context-menu@1.6.0
  - @loomidev/dropmenu@1.6.0
  - @loomidev/icons@1.6.0
  - @loomidev/input@1.6.0
  - @loomidev/tag-input@1.6.0
  - @loomidev/textarea@1.6.0
  - @loomidev/timepicker@1.6.0
  - @loomidev/toggle@1.6.0
  - @loomidev/tooltip@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies [87e9358]
  - @loomidev/select@1.5.0
  - @loomidev/input@1.5.0
  - @loomidev/context-menu@1.5.0
  - @loomidev/core@1.5.0
  - @loomidev/datepicker@1.5.0
  - @loomidev/dropmenu@1.5.0
  - @loomidev/icons@1.5.0
  - @loomidev/modal@1.5.0
  - @loomidev/tag-input@1.5.0
  - @loomidev/textarea@1.5.0
  - @loomidev/timepicker@1.5.0
  - @loomidev/toggle@1.5.0
  - @loomidev/tooltip@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies [37cf31e]
  - @loomidev/modal@1.4.2
  - @loomidev/context-menu@1.4.2
  - @loomidev/core@1.4.2
  - @loomidev/datepicker@1.4.2
  - @loomidev/dropmenu@1.4.2
  - @loomidev/icons@1.4.2
  - @loomidev/input@1.4.2
  - @loomidev/select@1.4.2
  - @loomidev/tag-input@1.4.2
  - @loomidev/textarea@1.4.2
  - @loomidev/timepicker@1.4.2
  - @loomidev/toggle@1.4.2
  - @loomidev/tooltip@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/context-menu@1.4.1
  - @loomidev/datepicker@1.4.1
  - @loomidev/dropmenu@1.4.1
  - @loomidev/icons@1.4.1
  - @loomidev/input@1.4.1
  - @loomidev/modal@1.4.1
  - @loomidev/select@1.4.1
  - @loomidev/tag-input@1.4.1
  - @loomidev/textarea@1.4.1
  - @loomidev/timepicker@1.4.1
  - @loomidev/toggle@1.4.1
  - @loomidev/tooltip@1.4.1

## 1.4.0

### Patch Changes

- 10d9d17: Coloured text, selected items and faint alerts are now readable in dark mode. Text in the primary or error colour is lighter on dark surfaces, and selected items get a dark tint instead of a near-white one. Light mode looks the same.
- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
- Updated dependencies [2c5db29]
- Updated dependencies [591516f]
  - @loomidev/core@1.4.0
  - @loomidev/datepicker@1.4.0
  - @loomidev/dropmenu@1.4.0
  - @loomidev/input@1.4.0
  - @loomidev/select@1.4.0
  - @loomidev/tag-input@1.4.0
  - @loomidev/textarea@1.4.0
  - @loomidev/timepicker@1.4.0
  - @loomidev/icons@1.4.0
  - @loomidev/context-menu@1.4.0
  - @loomidev/modal@1.4.0
  - @loomidev/toggle@1.4.0
  - @loomidev/tooltip@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
- Updated dependencies [3dc2104]
- Updated dependencies [3dc2104]
  - @loomidev/core@1.3.2
  - @loomidev/input@1.3.2
  - @loomidev/modal@1.3.2
  - @loomidev/context-menu@1.3.2
  - @loomidev/datepicker@1.3.2
  - @loomidev/dropmenu@1.3.2
  - @loomidev/icons@1.3.2
  - @loomidev/select@1.3.2
  - @loomidev/tag-input@1.3.2
  - @loomidev/textarea@1.3.2
  - @loomidev/timepicker@1.3.2
  - @loomidev/toggle@1.3.2
  - @loomidev/tooltip@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/context-menu@1.3.1
  - @loomidev/datepicker@1.3.1
  - @loomidev/dropmenu@1.3.1
  - @loomidev/icons@1.3.1
  - @loomidev/input@1.3.1
  - @loomidev/modal@1.3.1
  - @loomidev/select@1.3.1
  - @loomidev/tag-input@1.3.1
  - @loomidev/textarea@1.3.1
  - @loomidev/timepicker@1.3.1
  - @loomidev/toggle@1.3.1
  - @loomidev/tooltip@1.3.1

## 1.3.0

### Patch Changes

- 34b2e1f: Icons that components draw themselves, such as the close button in `<loomi-drawer>` and `<loomi-modal>`, are now built in: they show on first paint, in server-rendered HTML and with `@loomidev/icons/manual`. The manual entry logs each missing icon name once.
  
  `@loomidev/ssr/hydrate` replaces `@lit-labs/ssr-client/lit-element-hydrate-support.js`. With it, a value a script changes between a component loading and hydrating is shown, not just sent with the form.
- Updated dependencies [34b2e1f]
- Updated dependencies [e276c15]
- Updated dependencies [34b2e1f]
  - @loomidev/context-menu@1.3.0
  - @loomidev/dropmenu@1.3.0
  - @loomidev/modal@1.3.0
  - @loomidev/select@1.3.0
  - @loomidev/core@1.3.0
  - @loomidev/icons@1.3.0
  - @loomidev/datepicker@1.3.0
  - @loomidev/input@1.3.0
  - @loomidev/tag-input@1.3.0
  - @loomidev/textarea@1.3.0
  - @loomidev/timepicker@1.3.0
  - @loomidev/toggle@1.3.0
  - @loomidev/tooltip@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies [d981db2]
- Updated dependencies [39521b4]
  - @loomidev/core@1.2.0
  - @loomidev/dropmenu@1.2.0
  - @loomidev/input@1.2.0
  - @loomidev/select@1.2.0
  - @loomidev/textarea@1.2.0
  - @loomidev/context-menu@1.2.0
  - @loomidev/datepicker@1.2.0
  - @loomidev/modal@1.2.0
  - @loomidev/tag-input@1.2.0
  - @loomidev/timepicker@1.2.0
  - @loomidev/toggle@1.2.0
  - @loomidev/tooltip@1.2.0

## 1.1.0

### Minor Changes

- 76e379f: Month view in `<loomi-calendar>` draws all-day and multi-day events under the day numbers, with timed events below them, and a week grows to fit its events instead of being covered by the next one. `<loomi-chart>` bar, line, area, scatter and heatmap charts fill the width of their container with text that stays the same size, the left space fits the y-axis numbers, and the new `flush` attribute removes the space beside the plot. `<loomi-statistic>` adds `--loomi-stat-number-size` and the `number` and `currency` parts. `<loomi-table>` moves to the last page with rows when its data shrinks, adds a rows-per-page picker with `page-size-options`, includes `pageSize` in `loomi-page-change`, and no longer sends that event twice.

### Patch Changes

- @loomidev/context-menu@1.1.0
  - @loomidev/core@1.1.0
  - @loomidev/datepicker@1.1.0
  - @loomidev/dropmenu@1.1.0
  - @loomidev/input@1.1.0
  - @loomidev/modal@1.1.0
  - @loomidev/select@1.1.0
  - @loomidev/tag-input@1.1.0
  - @loomidev/textarea@1.1.0
  - @loomidev/timepicker@1.1.0
  - @loomidev/toggle@1.1.0
  - @loomidev/tooltip@1.1.0

## 1.0.0

### Minor Changes

- 9936eb3: `loomi-calendar` fixes for gaps found building Objees:
  
  - Month-view drag drops on the cell under the pointer, so events can move to another week or to a previous/next-month day shown in the grid.
  - Drag and resize only emit `loomi-event-change` after the pointer moves more than 4px and the time actually changes. A plain click no longer emits a change, and the click that ends a drag no longer emits `loomi-event-click`.
  - The toolbar wraps onto two rows below 560px of the calendar's own width, and exposes `toolbar`, `toolbar-start`, `toolbar-end` and `title` parts. Month-view pills hide the start time at that width.
  - New `compact-view` attribute: the view to open in when the calendar is narrow, unless `view` was set.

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
  - @loomidev/datepicker@1.0.0
  - @loomidev/core@1.0.0
  - @loomidev/toggle@1.0.0
  - @loomidev/input@1.0.0
  - @loomidev/modal@1.0.0
  - @loomidev/context-menu@1.0.0
  - @loomidev/dropmenu@1.0.0
  - @loomidev/select@1.0.0
  - @loomidev/tag-input@1.0.0
  - @loomidev/textarea@1.0.0
  - @loomidev/timepicker@1.0.0
  - @loomidev/tooltip@1.0.0

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0
  - @loomidev/context-menu@0.18.0
  - @loomidev/datepicker@0.18.0
  - @loomidev/dropmenu@0.18.0
  - @loomidev/input@0.18.0
  - @loomidev/modal@0.18.0
  - @loomidev/select@0.18.0
  - @loomidev/tag-input@0.18.0
  - @loomidev/textarea@0.18.0
  - @loomidev/timepicker@0.18.0
  - @loomidev/toggle@0.18.0
  - @loomidev/tooltip@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [0eb3327]
  - @loomidev/core@0.17.0
  - @loomidev/select@0.17.0
  - @loomidev/datepicker@0.17.0
  - @loomidev/tag-input@0.17.0
  - @loomidev/toggle@0.17.0
  - @loomidev/timepicker@0.17.0
  - @loomidev/input@0.17.0
  - @loomidev/textarea@0.17.0
  - @loomidev/context-menu@0.17.0
  - @loomidev/dropmenu@0.17.0
  - @loomidev/modal@0.17.0
  - @loomidev/tooltip@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/input@0.16.0
  - @loomidev/context-menu@0.16.0
  - @loomidev/datepicker@0.16.0
  - @loomidev/dropmenu@0.16.0
  - @loomidev/modal@0.16.0
  - @loomidev/select@0.16.0
  - @loomidev/tag-input@0.16.0
  - @loomidev/textarea@0.16.0
  - @loomidev/timepicker@0.16.0
  - @loomidev/toggle@0.16.0
  - @loomidev/tooltip@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/input@0.15.0
  - @loomidev/textarea@0.15.0
  - @loomidev/select@0.15.0
  - @loomidev/dropmenu@0.15.0
  - @loomidev/context-menu@0.15.0
  - @loomidev/datepicker@0.15.0
  - @loomidev/modal@0.15.0
  - @loomidev/tag-input@0.15.0
  - @loomidev/timepicker@0.15.0
  - @loomidev/toggle@0.15.0
  - @loomidev/tooltip@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/textarea@0.14.0
  - @loomidev/datepicker@0.14.0
  - @loomidev/context-menu@0.14.0
  - @loomidev/dropmenu@0.14.0
  - @loomidev/input@0.14.0
  - @loomidev/modal@0.14.0
  - @loomidev/select@0.14.0
  - @loomidev/tag-input@0.14.0
  - @loomidev/timepicker@0.14.0
  - @loomidev/toggle@0.14.0
  - @loomidev/tooltip@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [3fed1a7]
  - @loomidev/core@0.13.0
  - @loomidev/context-menu@0.13.0
  - @loomidev/datepicker@0.13.0
  - @loomidev/dropmenu@0.13.0
  - @loomidev/input@0.13.0
  - @loomidev/modal@0.13.0
  - @loomidev/select@0.13.0
  - @loomidev/tag-input@0.13.0
  - @loomidev/textarea@0.13.0
  - @loomidev/timepicker@0.13.0
  - @loomidev/toggle@0.13.0
  - @loomidev/tooltip@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [7569d90]
- Updated dependencies [b16e5be]
  - @loomidev/datepicker@0.12.0
  - @loomidev/core@0.12.0
  - @loomidev/select@0.12.0
  - @loomidev/timepicker@0.12.0
  - @loomidev/tag-input@0.12.0
  - @loomidev/context-menu@0.12.0
  - @loomidev/dropmenu@0.12.0
  - @loomidev/input@0.12.0
  - @loomidev/modal@0.12.0
  - @loomidev/textarea@0.12.0
  - @loomidev/toggle@0.12.0
  - @loomidev/tooltip@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [f8d070d]
- Updated dependencies [367ff79]
- Updated dependencies [fde1da3]
- Updated dependencies [f8d070d]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
  - @loomidev/datepicker@0.11.0
  - @loomidev/timepicker@0.11.0
  - @loomidev/select@0.11.0
  - @loomidev/tag-input@0.11.0
  - @loomidev/input@0.11.0
  - @loomidev/textarea@0.11.0
  - @loomidev/modal@0.11.0
  - @loomidev/context-menu@0.11.0
  - @loomidev/dropmenu@0.11.0
  - @loomidev/toggle@0.11.0
  - @loomidev/tooltip@0.11.0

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
- Updated dependencies [ef51d5e]
- Updated dependencies [92bd99d]
- Updated dependencies [9f5d56f]
- Updated dependencies [29cce36]
  - @loomidev/context-menu@0.10.0
  - @loomidev/core@0.10.0
  - @loomidev/datepicker@0.10.0
  - @loomidev/dropmenu@0.10.0
  - @loomidev/input@0.10.0
  - @loomidev/modal@0.10.0
  - @loomidev/select@0.10.0
  - @loomidev/tag-input@0.10.0
  - @loomidev/textarea@0.10.0
  - @loomidev/timepicker@0.10.0
  - @loomidev/toggle@0.10.0
  - @loomidev/tooltip@0.10.0

## 0.9.0

### Patch Changes

- Updated dependencies [3bae883]
  - @loomidev/dropmenu@0.9.0
  - @loomidev/modal@0.9.0
  - @loomidev/input@0.9.0
  - @loomidev/context-menu@0.9.0
  - @loomidev/core@0.9.0
  - @loomidev/datepicker@0.9.0
  - @loomidev/select@0.9.0
  - @loomidev/tag-input@0.9.0
  - @loomidev/textarea@0.9.0
  - @loomidev/timepicker@0.9.0
  - @loomidev/toggle@0.9.0
  - @loomidev/tooltip@0.9.0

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
  - @loomidev/datepicker@0.8.0
  - @loomidev/input@0.8.0
  - @loomidev/modal@0.8.0
  - @loomidev/select@0.8.0
  - @loomidev/tag-input@0.8.0
  - @loomidev/timepicker@0.8.0
  - @loomidev/dropmenu@0.8.0
  - @loomidev/context-menu@0.8.0
  - @loomidev/textarea@0.8.0
  - @loomidev/toggle@0.8.0
  - @loomidev/tooltip@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
- Updated dependencies [c952b7d]
  - @loomidev/select@0.7.0
  - @loomidev/core@0.7.0
  - @loomidev/context-menu@0.7.0
  - @loomidev/datepicker@0.7.0
  - @loomidev/dropmenu@0.7.0
  - @loomidev/input@0.7.0
  - @loomidev/modal@0.7.0
  - @loomidev/tag-input@0.7.0
  - @loomidev/textarea@0.7.0
  - @loomidev/timepicker@0.7.0
  - @loomidev/toggle@0.7.0
  - @loomidev/tooltip@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/core@0.6.0
  - @loomidev/datepicker@0.6.0
  - @loomidev/timepicker@0.6.0
  - @loomidev/tag-input@0.6.0
  - @loomidev/modal@0.6.0
  - @loomidev/select@0.6.0
  - @loomidev/tooltip@0.6.0
  - @loomidev/context-menu@0.6.0
  - @loomidev/dropmenu@0.6.0
  - @loomidev/input@0.6.0
  - @loomidev/textarea@0.6.0
  - @loomidev/toggle@0.6.0

## 0.5.0

### Minor Changes

- 450d1d3: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- 450d1d3: Fix accessibility defects found by a new library-wide axe sweep, and retune the theme's
  text tokens so every tier meets WCAG AA contrast on both the light and dark surface —
  `--loomi-text-muted` and `--loomi-text-faint` each shift one step (darker in light mode,
  lighter in dark), which is visible wherever muted copy and placeholders are rendered.

  `<loomi-button>` now forwards an `aria-label` written on the host to the inner control,
  so icon-only buttons can be named the way consumers already expect. `<loomi-progress-bar>`
  and `<loomi-progress-circle>` gain `label`, `<loomi-context-menu>` gains `label` for
  triggers whose slotted content is not text, and `<loomi-chat-window>` gains `locale`.

  Also fixed: `<loomi-autocomplete>` marks its input `role="combobox"` (`aria-expanded` was
  not permitted without it), `<loomi-context-menu>`'s target carries a button role,
  `<loomi-resizable-handle>` reports `aria-valuenow`, and the previously unnamed controls in
  `<loomi-pagination>`, `<loomi-colorpicker>`, `<loomi-filepicker>` and `<loomi-chat-window>`
  now have accessible names.

- ad81ae1: Deepen tests across the packages that still carried a single smoke test. `calendar` covers
  view switching, event rendering and re-rendering, locale-driven weekday headings and week
  start; `date-range-picker` covers open/close, presets and range reflection; `checkcards`
  covers selection limits and form submission; `filter-builder` covers adding, removing and
  emitting; plus keyboard coverage for the components changed alongside.

  Writing them pinned down three defaults that are easy to get wrong from the outside:
  `<loomi-calendar>` hides weekends unless asked, `<loomi-date-range-picker>` shows presets
  unless asked not to, and `<loomi-otp>` sizes itself from `total-digits` rather than
  `digits`.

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

- 7227978: Support server-side rendering. Every component now renders to Declarative Shadow DOM
  under `@lit-labs/ssr`, so a page can ship real, styled markup before any JavaScript runs
  — from Astro, Nuxt or Next.js, or as static HTML served by Rails, Laravel or Django.

  Sixteen components previously threw when rendered without a DOM, because they read light
  DOM children, measured layout, or wrote inline styles on the host during `render()`.
  Those reads are now guarded with lit's `isServer`. Components that derive content from
  light-DOM children (`<loomi-select>` with `<option>` elements, `<loomi-tabs>`,
  `<loomi-table>` with a `<template slot="row">`) render without that content on the server
  and fill it in at hydration; passing the same data through properties server-renders.

  `<loomi-timepicker>`'s clock stylesheet is now interpolated as a static value rather than
  a binding, since lit-html cannot bind inside a `<style>` element.

- Updated dependencies [450d1d3]
- Updated dependencies [d3bc58c]
- Updated dependencies [87c5d42]
- Updated dependencies [ec8801a]
- Updated dependencies [450d1d3]
- Updated dependencies [fdac5da]
- Updated dependencies [ec8801a]
- Updated dependencies [ae725e5]
- Updated dependencies [ad81ae1]
- Updated dependencies [87c5d42]
- Updated dependencies [7227978]
- Updated dependencies [742f156]
  - @loomidev/context-menu@0.5.0
  - @loomidev/core@0.5.0
  - @loomidev/input@0.5.0
  - @loomidev/dropmenu@0.5.0
  - @loomidev/datepicker@0.5.0
  - @loomidev/modal@0.5.0
  - @loomidev/timepicker@0.5.0
  - @loomidev/toggle@0.5.0
  - @loomidev/select@0.5.0
  - @loomidev/tag-input@0.5.0
  - @loomidev/textarea@0.5.0
  - @loomidev/tooltip@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/context-menu@0.4.1
- @loomidev/core@0.4.1
- @loomidev/datepicker@0.4.1
- @loomidev/dropmenu@0.4.1
- @loomidev/input@0.4.1
- @loomidev/modal@0.4.1
- @loomidev/select@0.4.1
- @loomidev/tag-input@0.4.1
- @loomidev/textarea@0.4.1
- @loomidev/timepicker@0.4.1
- @loomidev/toggle@0.4.1
- @loomidev/tooltip@0.4.1

## 0.4.0

### Minor Changes

- 9344aad: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- 9344aad: Fix accessibility defects found by a new library-wide axe sweep, and retune the theme's
  text tokens so every tier meets WCAG AA contrast on both the light and dark surface —
  `--loomi-text-muted` and `--loomi-text-faint` each shift one step (darker in light mode,
  lighter in dark), which is visible wherever muted copy and placeholders are rendered.

  `<loomi-button>` now forwards an `aria-label` written on the host to the inner control,
  so icon-only buttons can be named the way consumers already expect. `<loomi-progress-bar>`
  and `<loomi-progress-circle>` gain `label`, `<loomi-context-menu>` gains `label` for
  triggers whose slotted content is not text, and `<loomi-chat-window>` gains `locale`.

  Also fixed: `<loomi-autocomplete>` marks its input `role="combobox"` (`aria-expanded` was
  not permitted without it), `<loomi-context-menu>`'s target carries a button role,
  `<loomi-resizable-handle>` reports `aria-valuenow`, and the previously unnamed controls in
  `<loomi-pagination>`, `<loomi-colorpicker>`, `<loomi-filepicker>` and `<loomi-chat-window>`
  now have accessible names.

- 9344aad: Deepen tests across the packages that still carried a single smoke test. `calendar` covers
  view switching, event rendering and re-rendering, locale-driven weekday headings and week
  start; `date-range-picker` covers open/close, presets and range reflection; `checkcards`
  covers selection limits and form submission; `filter-builder` covers adding, removing and
  emitting; plus keyboard coverage for the components changed alongside.

  Writing them pinned down three defaults that are easy to get wrong from the outside:
  `<loomi-calendar>` hides weekends unless asked, `<loomi-date-range-picker>` shows presets
  unless asked not to, and `<loomi-otp>` sizes itself from `total-digits` rather than
  `digits`.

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

- 9344aad: Support server-side rendering. Every component now renders to Declarative Shadow DOM
  under `@lit-labs/ssr`, so a page can ship real, styled markup before any JavaScript runs
  — from Astro, Nuxt or Next.js, or as static HTML served by Rails, Laravel or Django.

  Sixteen components previously threw when rendered without a DOM, because they read light
  DOM children, measured layout, or wrote inline styles on the host during `render()`.
  Those reads are now guarded with lit's `isServer`. Components that derive content from
  light-DOM children (`<loomi-select>` with `<option>` elements, `<loomi-tabs>`,
  `<loomi-table>` with a `<template slot="row">`) render without that content on the server
  and fill it in at hydration; passing the same data through properties server-renders.

  `<loomi-timepicker>`'s clock stylesheet is now interpolated as a static value rather than
  a binding, since lit-html cannot bind inside a `<style>` element.

- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/context-menu@0.4.0
  - @loomidev/core@0.4.0
  - @loomidev/input@0.4.0
  - @loomidev/dropmenu@0.4.0
  - @loomidev/datepicker@0.4.0
  - @loomidev/modal@0.4.0
  - @loomidev/timepicker@0.4.0
  - @loomidev/toggle@0.4.0
  - @loomidev/select@0.4.0
  - @loomidev/tag-input@0.4.0
  - @loomidev/textarea@0.4.0
  - @loomidev/tooltip@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/context-menu@0.3.0
- @loomidev/core@0.3.0
- @loomidev/datepicker@0.3.0
- @loomidev/dropmenu@0.3.0
- @loomidev/input@0.3.0
- @loomidev/modal@0.3.0
- @loomidev/select@0.3.0
- @loomidev/tag-input@0.3.0
- @loomidev/textarea@0.3.0
- @loomidev/timepicker@0.3.0
- @loomidev/toggle@0.3.0
- @loomidev/tooltip@0.3.0

## 0.2.0

### Minor Changes

- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.

### Patch Changes

- 25c1177: Fixed the resource scheduler (`view="resource"`) rendering each room/resource row far
  too tall (up to hundreds of pixels instead of the intended ~72px) and positioning events
  under the wrong hour column on any viewport too narrow to fit every hour at its 80px
  minimum width. Both were caused by `.resource-timeline`: a stray `min-height` formula
  meant for the vertical day/week grid was overriding its intended fixed row height, and
  its absolutely-positioned `.resource-track` child contributed no intrinsic width of its
  own, so the row could compute a narrower width than the header above it and throw off
  the event `left`/`width` percentages.
- 505ea39: Replace raw gray ramps and `#ffffff` fallbacks with semantic Loomi surface, border, and
  on-primary text tokens so components respect dark mode and theme overrides consistently.
- Updated dependencies [697386a]
- Updated dependencies [0b73a79]
- Updated dependencies [0e4b550]
- Updated dependencies [8e300d8]
- Updated dependencies [697386a]
- Updated dependencies [fe159c4]
- Updated dependencies [0b97dfb]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [505ea39]
- Updated dependencies [697386a]
- Updated dependencies [5644747]
- Updated dependencies [e1e36b7]
  - @loomidev/core@0.2.0
  - @loomidev/context-menu@0.2.0
  - @loomidev/dropmenu@0.2.0
  - @loomidev/datepicker@0.2.0
  - @loomidev/input@0.2.0
  - @loomidev/modal@0.2.0
  - @loomidev/select@0.2.0
  - @loomidev/tag-input@0.2.0
  - @loomidev/textarea@0.2.0
  - @loomidev/timepicker@0.2.0
  - @loomidev/toggle@0.2.0
  - @loomidev/tooltip@0.2.0
