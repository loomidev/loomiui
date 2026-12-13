---
"@loomidev/navbar": minor
"@loomidev/map": minor
"@loomidev/ssr": minor
"@loomidev/theme": minor
"@loomidev/core": minor
"@loomidev/icons": minor
"@loomidev/side-nav": minor
"@loomidev/chart": minor
"@loomidev/filter-builder": minor
"@loomidev/table": minor
"@loomidev/data-grid": minor
"@loomidev/date-range-picker": minor
"@loomidev/components": minor
"@loomidev/navigation": minor
"@loomidev/content": minor
"@loomidev/calendar": patch
"@loomidev/command-palette": patch
"@loomidev/chat": patch
"@loomidev/creditcard": patch
"@loomidev/emoji-picker": patch
"@loomidev/horizontal-line-graph": patch
"@loomidev/input": patch
"@loomidev/modal": patch
"@loomidev/password": patch
"@loomidev/progress": patch
"@loomidev/qrcode": patch
"@loomidev/slider": patch
"@loomidev/text-editor": patch
"@loomidev/timer": patch
"@loomidev/video": patch
---

The rest of the Famakat gap report.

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
