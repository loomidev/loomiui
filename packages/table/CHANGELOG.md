# @loomidev/table

## 1.8.1

### Patch Changes

- @loomidev/checkbox@1.8.1
  - @loomidev/core@1.8.1
  - @loomidev/icons@1.8.1
  - @loomidev/input@1.8.1
  - @loomidev/pagination@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
  - @loomidev/core@1.8.0
  - @loomidev/checkbox@1.8.0
  - @loomidev/icons@1.8.0
  - @loomidev/input@1.8.0
  - @loomidev/pagination@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0
  - @loomidev/input@1.7.0
  - @loomidev/checkbox@1.7.0
  - @loomidev/icons@1.7.0
  - @loomidev/pagination@1.7.0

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
  - @loomidev/checkbox@1.6.0
  - @loomidev/icons@1.6.0
  - @loomidev/input@1.6.0
  - @loomidev/pagination@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies [87e9358]
  - @loomidev/input@1.5.0
  - @loomidev/checkbox@1.5.0
  - @loomidev/core@1.5.0
  - @loomidev/icons@1.5.0
  - @loomidev/pagination@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/checkbox@1.4.2
  - @loomidev/core@1.4.2
  - @loomidev/icons@1.4.2
  - @loomidev/input@1.4.2
  - @loomidev/pagination@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/checkbox@1.4.1
  - @loomidev/icons@1.4.1
  - @loomidev/input@1.4.1
  - @loomidev/pagination@1.4.1

## 1.4.0

### Patch Changes

- 10d9d17: Coloured text, selected items and faint alerts are now readable in dark mode. Text in the primary or error colour is lighter on dark surfaces, and selected items get a dark tint instead of a near-white one. Light mode looks the same.
- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
- Updated dependencies [2c5db29]
  - @loomidev/core@1.4.0
  - @loomidev/checkbox@1.4.0
  - @loomidev/input@1.4.0
  - @loomidev/icons@1.4.0
  - @loomidev/pagination@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
- Updated dependencies [3dc2104]
  - @loomidev/core@1.3.2
  - @loomidev/input@1.3.2
  - @loomidev/checkbox@1.3.2
  - @loomidev/icons@1.3.2
  - @loomidev/pagination@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/checkbox@1.3.1
  - @loomidev/icons@1.3.1
  - @loomidev/input@1.3.1
  - @loomidev/pagination@1.3.1

## 1.3.0

### Minor Changes

- 34b2e1f: `<loomi-table>` has a public `page` property and attribute, so an app can go to a page, for example back to 1 when a filter outside the table changes. `--loomi-option-hover-bg` and `--loomi-option-hover-fg` set the colours of the highlighted row in selects, menus and picker lists without changing the theme's primary colours, with `--loomi-option-destructive-hover-bg` and `--loomi-option-destructive-hover-fg` for destructive menu items. `--loomi-button-bg`, `--loomi-button-fg` and `--loomi-button-hover` set the colours of solid buttons that have no `color`, including the OK button in a plain `<loomi-modal>`.
- e276c15: - Table: `clickable` rows are focusable and fire `loomi-row-click` on Enter or Space. New `rowHref` links each row (cancelable through `loomi-row-click`, which now carries `href`).
  - Modal: closes and is removed when the place it came from leaves the page while it's open, so it no longer sits over the next route with scrolling locked. `OverlayReparent` takes an `onOriginGone` callback for this.
  - Map: tiles now cover the whole visible drawing, not just the viewBox. New `bounds`, `padding` and `max-tile-zoom`. Selectable regions are one tab stop, with arrow keys, Home and End between them.

### Patch Changes

- 34b2e1f: Icons that components draw themselves, such as the close button in `<loomi-drawer>` and `<loomi-modal>`, are now built in: they show on first paint, in server-rendered HTML and with `@loomidev/icons/manual`. The manual entry logs each missing icon name once.
  
  `@loomidev/ssr/hydrate` replaces `@lit-labs/ssr-client/lit-element-hydrate-support.js`. With it, a value a script changes between a component loading and hydrating is shown, not just sent with the form.
- Updated dependencies [e276c15]
- Updated dependencies [34b2e1f]
  - @loomidev/core@1.3.0
  - @loomidev/icons@1.3.0
  - @loomidev/checkbox@1.3.0
  - @loomidev/input@1.3.0
  - @loomidev/pagination@1.3.0

## 1.2.0

### Minor Changes

- 39521b4: `<loomi-progress-steps>` accepts `orientation="auto"`, which stacks the steps when their container is too narrow for them side by side, uses less padding at `size="small"`, and adds `--loomi-progress-step-padding` and `--loomi-progress-step-panel-padding`. CSS in `<loomi-table>`'s `<template slot="styles">` now always wins over the table's own styles. `<loomi-profile-menu>`, `<loomi-dropmenu>` and `<loomi-context-menu>` no longer draw lines between items when `divided` is off or `"false"`.

### Patch Changes

- d981db2: On/off attributes set to `"false"` now look switched off as well: `block` on `<loomi-button>`, `no-clearing` on the form fields, `transparent` on `<loomi-table>`, `<loomi-profile-menu>`, `<loomi-filepicker>` and `<loomi-listview>`, `no-padding` on the accordion, `as-flex` on list items and `stacked` on avatars. A `<loomi-dropmenu-item radio="false">` is no longer unchecked along with the radio items in its group.
  
  Changing an on/off attribute to `"false"` after the page has loaded now switches off its styles too, on every component. For example, `<loomi-side-nav-item active="false">` no longer stays highlighted.
- 6f4bcef: `transparent` on `<loomi-table>` now lets the page show through. Before, the box around the table stayed white.
- Updated dependencies [d981db2]
  - @loomidev/checkbox@1.2.0
  - @loomidev/core@1.2.0
  - @loomidev/input@1.2.0
  - @loomidev/icons@1.2.0
  - @loomidev/pagination@1.2.0

## 1.1.0

### Minor Changes

- 76e379f: Month view in `<loomi-calendar>` draws all-day and multi-day events under the day numbers, with timed events below them, and a week grows to fit its events instead of being covered by the next one. `<loomi-chart>` bar, line, area, scatter and heatmap charts fill the width of their container with text that stays the same size, the left space fits the y-axis numbers, and the new `flush` attribute removes the space beside the plot. `<loomi-statistic>` adds `--loomi-stat-number-size` and the `number` and `currency` parts. `<loomi-table>` moves to the last page with rows when its data shrinks, adds a rows-per-page picker with `page-size-options`, includes `pageSize` in `loomi-page-change`, and no longer sends that event twice.

### Patch Changes

- @loomidev/checkbox@1.1.0
  - @loomidev/core@1.1.0
  - @loomidev/icons@1.1.0
  - @loomidev/input@1.1.0
  - @loomidev/pagination@1.1.0

## 1.0.0

### Minor Changes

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
  - @loomidev/checkbox@1.0.0
  - @loomidev/icons@1.0.0
  - @loomidev/input@1.0.0
  - @loomidev/pagination@1.0.0

## 0.18.0

### Minor Changes

- fb65035: Fixes from issue #208.
  
  - theme: `tailwind-colors.css` fallbacks are valid CSS (`var(--_loomi-*-default)`) and the file declares the defaults on `:root`, so it works on the page. New `@loomidev/theme/defaults.css` publishes every default on `:root` (dark values under `.dark`).
  - theme: semantic tokens (`--loomi-surface`, `--loomi-text`, `--loomi-text-on-primary`, …) are now private defaults like the palette, so a page's `:root` override reaches inside every component. Breaking: these are no longer declared under their public names on `:host`.
  - button: `color="secondary"` on a solid button fills with the secondary palette. Filled text uses `--loomi-text-on-<color>` (white by default). A `can-submit` button with `name`/`value` adds the pair to the submission. `element.click()` on the host submits or follows the link like a native button. A disabled fieldset disables it.
  - table: authored `part` attributes are documented as styleable, `<template slot="styles">` applies a stylesheet inside the table, and new `badge`, `muted`, `thumb` and `actions` cell helpers.
  - lightbox: the trigger has `part="trigger"` and fills the host; the fallback image has `part="image"`.
  - checkcards: `required` blocks an empty submission and keeps the last selected card.
  - filepicker: `capture` opens the phone camera.
  - empty-state: the built-in illustration is a WebP loaded on demand, so importing the component no longer pulls in ~170 kB.

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0
  - @loomidev/checkbox@0.18.0
  - @loomidev/input@0.18.0
  - @loomidev/pagination@0.18.0
  - @loomidev/icons@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [0eb3327]
  - @loomidev/core@0.17.0
  - @loomidev/checkbox@0.17.0
  - @loomidev/input@0.17.0
  - @loomidev/pagination@0.17.0
  - @loomidev/icons@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/input@0.16.0
  - @loomidev/checkbox@0.16.0
  - @loomidev/pagination@0.16.0
  - @loomidev/icons@0.16.0

## 0.15.0

### Minor Changes

- f689dc6: - Every form control (`input`, `password`, `textarea`, `select`, `number`, `filepicker`) takes an `error` attribute: a message supplied from outside, such as a server-side rejection, shown below the field on load with `aria-invalid`/`aria-describedby`, and cleared when the user edits the value.
  - `loomi-dropmenu-item` takes `href`, `target` and `rel`; the whole row renders as a real link (so `loomi-profile-menu` rows can be links too).
  - `loomi-pagination` takes `href-template` (e.g. `/orders?page={page}`) to render every control as a link; `loomi-page-change` is then cancelable.
  - `loomi-empty-state` takes `button-href`/`button-target`, and renders slotted content in the actions row.
  - `loomi-table` manual templates: a `footer` template rendered as `<tfoot>`, `align`/`nowrap`/`width` column options on header cells, `row`/`header-cell`/`cell`/`footer-cell` parts, and built-in cell helper classes.
  - `loomi-tabs` takes `overflow="scroll"` for a single scrolling line of headings with edge fades and scroll buttons; `url` tabs render as real links.
  - `@loomidev/icons` accepts upstream Heroicons spellings (`squares-2x2`, `h1`) and warns once about unknown names.
  - `loomi-number`'s floating label can use the full field width instead of truncating between the stepper buttons.
  - `@loomidev/theme/undefined.css`: optional placeholders that reserve space for `loomi-*` elements before they are defined.

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/input@0.15.0
  - @loomidev/pagination@0.15.0
  - @loomidev/icons@0.15.0
  - @loomidev/checkbox@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/checkbox@0.14.0
  - @loomidev/input@0.14.0
  - @loomidev/pagination@0.14.0
  - @loomidev/icons@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [6f748ba]
- Updated dependencies [3fed1a7]
  - @loomidev/icons@0.13.0
  - @loomidev/core@0.13.0
  - @loomidev/checkbox@0.13.0
  - @loomidev/input@0.13.0
  - @loomidev/pagination@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [b16e5be]
  - @loomidev/core@0.12.0
  - @loomidev/checkbox@0.12.0
  - @loomidev/input@0.12.0
  - @loomidev/pagination@0.12.0
  - @loomidev/icons@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [f8d070d]
- Updated dependencies [fde1da3]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
  - @loomidev/input@0.11.0
  - @loomidev/checkbox@0.11.0
  - @loomidev/pagination@0.11.0
  - @loomidev/icons@0.11.0

## 0.10.0

### Minor Changes

- ee9d5a7: Cut what components cost a consumer bundle.
  
  - Icons load on demand. `@loomidev/icons` no longer inlines Heroicons: each icon is its own module, loaded the first time it renders, through the new `loomiIcon()` directive, `hasLoomiIcon()` and `loadLoomiIcon()`. `getLoomiIcon()` now returns only icons that are ready (registered, provided or already loaded). `import "@loomidev/icons/all"` restores the eager set. Components ship their own chrome icons statically via `provideLoomiIcons()`. The Heroicons set is now complete (324 icons per variant).
  - Iconsax and Untitled UI are opt-in: `import "@loomidev/icons/iconsax"` / `"@loomidev/icons/untitledui"`. Until then their names are unknown and `<loomi-icon>` falls back to its slot with a one-time console warning. `<loomi-text-editor>` registers the toolbar icons it uses, so it needs neither.
  - Every package declares `"sideEffects"` precisely, so bundlers tree-shake unused modules.
  - `@loomidev/button` safelists only the utility classes it builds at runtime; its compiled styles drop from 89 KB to 14 KB. The button is now about 8.4 KB min+gz including styles (was about 102 KB).
  - `LOOMI_CONTROL_SIZES` moved to core's `size` module (same export from `@loomidev/core`), so importing it no longer pulls in the field stylesheets.
  - Each README has a Bundle size section, and `pnpm check:bundle-size` reports every package's size in CI with a 10 KB hard limit on the button.

### Patch Changes

- Updated dependencies [ee9d5a7]
- Updated dependencies [a0482d2]
- Updated dependencies [92bd99d]
- Updated dependencies [9f5d56f]
- Updated dependencies [29cce36]
  - @loomidev/checkbox@0.10.0
  - @loomidev/core@0.10.0
  - @loomidev/icons@0.10.0
  - @loomidev/input@0.10.0
  - @loomidev/pagination@0.10.0

## 0.9.0

### Patch Changes

- @loomidev/input@0.9.0
  - @loomidev/checkbox@0.9.0
  - @loomidev/core@0.9.0
  - @loomidev/icons@0.9.0
  - @loomidev/pagination@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [661d4c0]
- Updated dependencies [d48fb64]
  - @loomidev/core@0.8.0
  - @loomidev/input@0.8.0
  - @loomidev/checkbox@0.8.0
  - @loomidev/pagination@0.8.0
  - @loomidev/icons@0.8.0

## 0.7.0

### Minor Changes

- c952b7d: A table wider than its container now makes its scroll box a focusable, labelled `role="region"` with a visible focus ring, so keyboard users can reach it and scroll with the arrow keys (axe `scrollable-region-focusable`). It reverts to a plain box once the table fits. Name it with the new `aria-label` attribute, else the host `title`, else the localized "Scrollable table" (new `table.scrollRegion` key in core's locales). The scroll box is exposed as `part="scroll"`.

### Patch Changes

- Updated dependencies [c952b7d]
  - @loomidev/core@0.7.0
  - @loomidev/checkbox@0.7.0
  - @loomidev/icons@0.7.0
  - @loomidev/input@0.7.0
  - @loomidev/pagination@0.7.0

## 0.6.0

### Minor Changes

- fd109c2: Add a `<template slot="body">` for static rows, so a manually authored table works in plain HTML. The README's manual-layout example used bare `<th>`/`<tr>` children, which the HTML parser drops before they reach the component.

### Patch Changes

- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/core@0.6.0
  - @loomidev/checkbox@0.6.0
  - @loomidev/input@0.6.0
  - @loomidev/pagination@0.6.0
  - @loomidev/icons@0.6.0

## 0.5.0

### Patch Changes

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
- Updated dependencies [450d1d3]
- Updated dependencies [fdac5da]
- Updated dependencies [ec8801a]
- Updated dependencies [ec8801a]
- Updated dependencies [87c5d42]
- Updated dependencies [7227978]
- Updated dependencies [742f156]
  - @loomidev/core@0.5.0
  - @loomidev/pagination@0.5.0
  - @loomidev/input@0.5.0
  - @loomidev/checkbox@0.5.0
  - @loomidev/icons@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/checkbox@0.4.1
- @loomidev/core@0.4.1
- @loomidev/icons@0.4.1
- @loomidev/input@0.4.1
- @loomidev/pagination@0.4.1

## 0.4.0

### Patch Changes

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
  - @loomidev/core@0.4.0
  - @loomidev/pagination@0.4.0
  - @loomidev/input@0.4.0
  - @loomidev/checkbox@0.4.0
  - @loomidev/icons@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/checkbox@0.3.0
- @loomidev/core@0.3.0
- @loomidev/icons@0.3.0
- @loomidev/input@0.3.0
- @loomidev/pagination@0.3.0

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

- Updated dependencies [697386a]
- Updated dependencies [0b73a79]
- Updated dependencies [697386a]
- Updated dependencies [8f0bc31]
- Updated dependencies [fe159c4]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [697386a]
- Updated dependencies [5644747]
- Updated dependencies [e1e36b7]
  - @loomidev/core@0.2.0
  - @loomidev/icons@0.2.0
  - @loomidev/checkbox@0.2.0
  - @loomidev/input@0.2.0
  - @loomidev/pagination@0.2.0
