# @loomidev/icons

## 1.8.1

No changes in this release.

## 1.8.0

No changes in this release.

## 1.7.0

No changes in this release.

## 1.6.0

No changes in this release.

## 1.5.0

No changes in this release.

## 1.4.2

No changes in this release.

## 1.4.1

No changes in this release.

## 1.4.0

### Patch Changes

- 2c5db29: Apps built with Next.js or Webpack no longer fail with "Can't resolve './svg/'". No extra configuration is needed.

## 1.3.2

No changes in this release.

## 1.3.1

No changes in this release.

## 1.3.0

### Patch Changes

- 34b2e1f: Icons that components draw themselves, such as the close button in `<loomi-drawer>` and `<loomi-modal>`, are now built in: they show on first paint, in server-rendered HTML and with `@loomidev/icons/manual`. The manual entry logs each missing icon name once.
  
  `@loomidev/ssr/hydrate` replaces `@lit-labs/ssr-client/lit-element-hydrate-support.js`. With it, a value a script changes between a component loading and hydrating is shown, not just sent with the form.

## 1.2.0

No changes in this release.

## 1.1.0

No changes in this release.

## 1.0.0

### Minor Changes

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

## 0.18.0

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

No changes in this release.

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

## 0.14.0

No changes in this release.

## 0.13.0

### Patch Changes

- 6f748ba: The Heroicons loader that the first dynamic icon fetches is smaller: about 3.5 KB gzipped, down from 4.4 KB. Each icon still loads as its own chunk in every bundler, and an unknown icon name resolves `undefined` without a request.

## 0.12.0

No changes in this release.

## 0.11.0

No changes in this release.

## 0.10.0

### Minor Changes

- ee9d5a7: Cut what components cost a consumer bundle.
  
  - Icons load on demand. `@loomidev/icons` no longer inlines Heroicons: each icon is its own module, loaded the first time it renders, through the new `loomiIcon()` directive, `hasLoomiIcon()` and `loadLoomiIcon()`. `getLoomiIcon()` now returns only icons that are ready (registered, provided or already loaded). `import "@loomidev/icons/all"` restores the eager set. Components ship their own chrome icons statically via `provideLoomiIcons()`. The Heroicons set is now complete (324 icons per variant).
  - Iconsax and Untitled UI are opt-in: `import "@loomidev/icons/iconsax"` / `"@loomidev/icons/untitledui"`. Until then their names are unknown and `<loomi-icon>` falls back to its slot with a one-time console warning. `<loomi-text-editor>` registers the toolbar icons it uses, so it needs neither.
  - Every package declares `"sideEffects"` precisely, so bundlers tree-shake unused modules.
  - `@loomidev/button` safelists only the utility classes it builds at runtime; its compiled styles drop from 89 KB to 14 KB. The button is now about 8.4 KB min+gz including styles (was about 102 KB).
  - `LOOMI_CONTROL_SIZES` moved to core's `size` module (same export from `@loomidev/core`), so importing it no longer pulls in the field stylesheets.
  - Each README has a Bundle size section, and `pnpm check:bundle-size` reports every package's size in CI with a 10 KB hard limit on the button.

## 0.9.0

## 0.8.0

## 0.7.0

## 0.6.0

## 0.5.0

### Minor Changes

- ec8801a: Fix `source="iconsax"` and `source="untitledui"` rendering blank in bundled apps.

  Disk-based icons resolved their `.svg` files through `new URL("./svg/", import.meta.url)`.
  A bundler inlines that module into a chunk and never copies `dist/svg/`, so the URL
  pointed somewhere that does not exist and the fetch 404'd — silently, because a failed
  fetch leaves the sized placeholder `<svg>` empty. Vite's dev server made it worse by
  serving `node_modules` over HTTP, so it only broke in production builds.

  Icons now load from per-icon ES modules generated into `dist/icons/`, referenced through
  static literal specifiers that every bundler can trace and code-split. No configuration
  and no asset-copying step.

  Two additions for finer control:

  - `registerLoomiDiskIcon(source, name, markup, type?)` renders a statically imported icon
    with no runtime lookup and no dynamic chunk, via the new
    `@loomidev/icons/icons/<source>/<type>/<name>.js` subpath.
  - `setLoomiIconBasePath(path)` / `getLoomiIconBasePath()` serve the raw `.svg` files from
    a path you control — a copied folder or a CDN — keeping icon data out of your JS.

  Also adds `hasLoomiDiskIcon(source, name, type?)`, a synchronous name check that loads
  nothing. The raw `.svg` files still ship and still resolve wherever the package keeps its
  real module URL (CDN, import map, plain `<script type="module">`).

## 0.4.1

## 0.4.0

### Minor Changes

- 9344aad: Fix `source="iconsax"` and `source="untitledui"` rendering blank in bundled apps.

  Disk-based icons resolved their `.svg` files through `new URL("./svg/", import.meta.url)`.
  A bundler inlines that module into a chunk and never copies `dist/svg/`, so the URL
  pointed somewhere that does not exist and the fetch 404'd — silently, because a failed
  fetch leaves the sized placeholder `<svg>` empty. Vite's dev server made it worse by
  serving `node_modules` over HTTP, so it only broke in production builds.

  Icons now load from per-icon ES modules generated into `dist/icons/`, referenced through
  static literal specifiers that every bundler can trace and code-split. No configuration
  and no asset-copying step.

  Two additions for finer control:

  - `registerLoomiDiskIcon(source, name, markup, type?)` renders a statically imported icon
    with no runtime lookup and no dynamic chunk, via the new
    `@loomidev/icons/icons/<source>/<type>/<name>.js` subpath.
  - `setLoomiIconBasePath(path)` / `getLoomiIconBasePath()` serve the raw `.svg` files from
    a path you control — a copied folder or a CDN — keeping icon data out of your JS.

  Also adds `hasLoomiDiskIcon(source, name, type?)`, a synchronous name check that loads
  nothing. The raw `.svg` files still ship and still resolve wherever the package keeps its
  real module URL (CDN, import map, plain `<script type="module">`).

## 0.3.0

## 0.2.0

### Minor Changes

- 8f0bc31: Add `iconsax` (outline/solid/twotone) and `untitledui` (outline) icon sets, selected via the new `<loomi-icon source="...">` attribute (`heroicons` stays the default). Unlike Heroicons, these ship as real `.svg` files fetched and cached on demand instead of being inlined as JS, so using one icon from either set doesn't bundle the other few thousand.
- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.
