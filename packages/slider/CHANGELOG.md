# @loomidev/slider

## 1.8.1

### Patch Changes

- @loomidev/core@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
  - @loomidev/core@1.8.0

## 1.7.0

### Minor Changes

- 830d1cf: Form controls: a value set from script is sent with the form straight away, as with a native field. Before, `new FormData(form)` or a submit on the next line still sent the old value until the control had rendered, and `<loomi-tags>` ignored a `selected-value` set after it loaded. As with native fields, a script set fires no `input` or `change` event.
  
  Every form control has a read-only `formValue`: exactly what it sends with its form, as a string, an array when it sends several entries, or `null` when it sends nothing. Core exports the helpers behind it, `attachFormInternals`, `readFormValue` and `submitValueOnSet`.
  
  Tags: `single` makes a group a radio-style choice of one tag that submits one value, with arrow-key navigation. Choosable tags can now be reached with Tab and toggled with Space or Enter, and screen readers hear them as checkboxes or radios. `<loomi-tags>` gains `value` and `values`. A tag with `href` is a real link, `current` marks the current page (`aria-current="page"`), and `scrollable` keeps a row of tags on one line that scrolls sideways with the current tag in view.
  
  Countries: phone mode submits the number in E.164 form (`+233244123456`), without formatting or a leading trunk `0`. Typing or pasting a number with its country code picks that country, and so does setting `value` to an E.164 number. A bare `+44` number now resolves to the United Kingdom rather than Guernsey.

### Patch Changes

- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0

## 1.6.0

### Patch Changes

- Updated dependencies [8ab0692]
- Updated dependencies [8f3b9ff]
  - @loomidev/core@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/core@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/core@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
  - @loomidev/core@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
  - @loomidev/core@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies [e276c15]
  - @loomidev/core@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies [d981db2]
  - @loomidev/core@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/core@1.1.0

## 1.0.0

### Minor Changes

- ecb0fb6: API additions from gaps found while building an app with LoomiUI:
  
  - `loomi-datepicker`: a `value` attribute sets the initial date, like `<input value>`. `selected-value` still works but is deprecated.
  - `showLoomiNotification()` also accepts an options object: `showLoomiNotification({ title, message, type, dismissIn, name })`.
  - `loomi-progress-steps`: `interactive` (still default `true`) only applies when a step has content, so a plain status stepper is no longer clickable and has no empty panel.
  - `loomi-slider`: new `label`, `accessible-label`, `value-prefix`, `value-suffix` and `max-label`. The formatted value is also the handles' `aria-valuetext`.
  - `loomi-data-grid`: `rowHref` makes each row a real link; `loomi-row-action` now carries `source` (`pointer` or `keyboard`) and `href`, and is cancelable; new `row`, `cell` and `row-link` parts; links in cells use `--loomi-data-grid-link-color`.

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

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0

## 0.17.0

### Minor Changes

- 0eb3327: - **Security:** `loomi-card` and `loomi-contact-card` no longer run a `url` ending in `)` as JavaScript. Breaking if you relied on it: listen for `click` instead.
  - `loomi-card`, `loomi-contact-card` and `loomi-statistic` render `url` as a real `<a href>` (with a new `target`), and select's `empty-action-url` is a real link. They can be opened in a new tab and work without JavaScript. `loomi-contact-card` no longer navigates twice.
  - A disabled `<fieldset>` now disables every LoomiUI form control inside it.
  - Back/forward navigation and browser autofill now restore LoomiUI field values.
  - `loomi-select multiple`, `loomi-checkcards` (when `max` isn't 1) and `loomi-tags` submit one form entry per value, like a native `<select multiple>`, instead of one comma-joined value. Breaking for servers that split the comma string: read the repeated entries (or name the field `tags[]` in PHP/Laravel).
  - Every form control now takes `error` for a server-supplied message. New in core: `LoomiFieldErrorController`, `multiValueFormValue()` and `isDisabled`.

### Patch Changes

- Updated dependencies [0eb3327]
  - @loomidev/core@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [3fed1a7]
  - @loomidev/core@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [b16e5be]
  - @loomidev/core@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0

## 0.10.0

### Minor Changes

- 29cce36: Form controls now follow the native value-and-events contract (documented in `@loomidev/core`'s README), so framework two-way bindings work on the tags directly.
  
  - `<loomi-select>` gains a settable `value` (comma-joined when `multiple`) and `values` (`string[]`), and fires `input` before `change` on every pick. Typing in its search box no longer fires `input` on the host, and a pick survives a later `data` swap.
  - `<loomi-checkbox>` and `<loomi-toggle>` expose a read-only `type` of `"checkbox"`, `<loomi-radio>` one of `"radio"`. All three fire `input` (with `checked` already updated) before `change`. Setting a radio's `checked` unchecks the rest of its group, as a native radio does.
  - `<loomi-otp>` gains a settable `value` and now fires `input` on each edit and `change` when focus leaves the boxes. Moving it in the DOM no longer clears the code.
  - `<loomi-datepicker>`, `<loomi-timepicker>` and `<loomi-slider>` turn their read-only `value` into a settable one. `<loomi-checkcards>` gains `value`/`values`. `<loomi-filepicker>` gains a native-style `value` (set `""` to clear). Each now fires `input` before `change` on user edits. The timepicker and checkcards honor `selected-value` changes after the first render, and the timepicker converts between 12- and 24-hour input.
  - `<loomi-input>`, `<loomi-password>`, `<loomi-textarea>`, `<loomi-number>`, `<loomi-autocomplete>`, `<loomi-tag-input>`, `<loomi-text-editor>` and `<loomi-slider>` fire exactly one `input` per edit (the inner field's native event used to leak through as a second one). Text fields re-sync when a listener rewrites `value` mid-edit.
  - `<loomi-text-editor>` fires `change` only when focus leaves after an edit, not on every blur. `<loomi-number>` no longer fires an extra `input` on commit unless the commit clamped the number. `<loomi-autocomplete>` commits typed free text with `change` on leaving the field. `<loomi-timepicker>` no longer fires `change` for a pick that leaves the time unchanged.
  - `@loomidev/react` wrappers gain `onInput` where the controls newly declare `input`.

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
  - @loomidev/core@0.10.0

## 0.9.0

### Patch Changes

- @loomidev/core@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [661d4c0]
- Updated dependencies [d48fb64]
  - @loomidev/core@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
  - @loomidev/core@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/core@0.6.0

## 0.5.0

### Minor Changes

- 450d1d3: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- ec8801a: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.
- Updated dependencies [450d1d3]
- Updated dependencies [d3bc58c]
- Updated dependencies [742f156]
  - @loomidev/core@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/core@0.4.1

## 0.4.0

### Minor Changes

- 9344aad: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- 9344aad: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/core@0.4.0

## 0.3.0

### Patch Changes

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

- Updated dependencies [697386a]
- Updated dependencies [0b73a79]
- Updated dependencies [697386a]
- Updated dependencies [fe159c4]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [697386a]
- Updated dependencies [e1e36b7]
  - @loomidev/core@0.2.0
