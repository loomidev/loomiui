# @loomidev/ssr

## 1.8.1

### Patch Changes

- @loomidev/theme@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [be7ab1b]
  - @loomidev/theme@1.8.0

## 1.7.0

### Patch Changes

- @loomidev/theme@1.7.0

## 1.6.0

### Patch Changes

- Updated dependencies [8f3b9ff]
  - @loomidev/theme@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/theme@1.5.0

## 1.4.2

### Patch Changes

- 914199f: Server rendering now uses parse5 8.1.1, which fixes a denial-of-service bug in how earlier versions read malformed text.
- @loomidev/theme@1.4.2

## 1.4.1

### Patch Changes

- @loomidev/theme@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
  - @loomidev/theme@1.4.0

## 1.3.2

### Patch Changes

- @loomidev/theme@1.3.2

## 1.3.1

### Patch Changes

- 0e28b80: A value a script changes after a server-rendered component loads, but before it hydrates, is now shown with Lit's own hydration support too, not only with `@loomidev/ssr/hydrate`. The component renders afresh in that case instead of keeping the server's HTML. `@loomidev/ssr/hydrate` is now the same as Lit's import.
- @loomidev/theme@1.3.1

## 1.3.0

### Minor Changes

- 34b2e1f: Icons that components draw themselves, such as the close button in `<loomi-drawer>` and `<loomi-modal>`, are now built in: they show on first paint, in server-rendered HTML and with `@loomidev/icons/manual`. The manual entry logs each missing icon name once.
  
  `@loomidev/ssr/hydrate` replaces `@lit-labs/ssr-client/lit-element-hydrate-support.js`. With it, a value a script changes between a component loading and hydrating is shown, not just sent with the form.

### Patch Changes

- @loomidev/theme@1.3.0

## 1.2.0

### Patch Changes

- @loomidev/theme@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/theme@1.1.0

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
  - @loomidev/theme@1.0.0
