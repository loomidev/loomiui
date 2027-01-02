# @loomidev/text-editor

## 1.8.1

### Patch Changes

- @loomidev/core@1.8.1
  - @loomidev/filepicker@1.8.1
  - @loomidev/icon@1.8.1
  - @loomidev/icons@1.8.1
  - @loomidev/input@1.8.1
  - @loomidev/modal@1.8.1
  - @loomidev/notification@1.8.1
  - @loomidev/select@1.8.1
  - @loomidev/theme@1.8.1
  - @loomidev/tooltip@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [be7ab1b]
- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
- Updated dependencies [3d24960]
  - @loomidev/select@1.8.0
  - @loomidev/core@1.8.0
  - @loomidev/theme@1.8.0
  - @loomidev/modal@1.8.0
  - @loomidev/filepicker@1.8.0
  - @loomidev/icon@1.8.0
  - @loomidev/icons@1.8.0
  - @loomidev/input@1.8.0
  - @loomidev/notification@1.8.0
  - @loomidev/tooltip@1.8.0

## 1.7.0

### Minor Changes

- 830d1cf: Form controls: a value set from script is sent with the form straight away, as with a native field. Before, `new FormData(form)` or a submit on the next line still sent the old value until the control had rendered, and `<loomi-tags>` ignored a `selected-value` set after it loaded. As with native fields, a script set fires no `input` or `change` event.
  
  Every form control has a read-only `formValue`: exactly what it sends with its form, as a string, an array when it sends several entries, or `null` when it sends nothing. Core exports the helpers behind it, `attachFormInternals`, `readFormValue` and `submitValueOnSet`.
  
  Tags: `single` makes a group a radio-style choice of one tag that submits one value, with arrow-key navigation. Choosable tags can now be reached with Tab and toggled with Space or Enter, and screen readers hear them as checkboxes or radios. `<loomi-tags>` gains `value` and `values`. A tag with `href` is a real link, `current` marks the current page (`aria-current="page"`), and `scrollable` keeps a row of tags on one line that scrolls sideways with the current tag in view.
  
  Countries: phone mode submits the number in E.164 form (`+233244123456`), without formatting or a leading trunk `0`. Typing or pasting a number with its country code picks that country, and so does setting `value` to an E.164 number. A bare `+44` number now resolves to the United Kingdom rather than Guernsey.

### Patch Changes

- 830d1cf: Fields: a label that floats onto the top border now sits in a gap cut out of the border, instead of painting a background to hide it. Fields look right on any background (a card, a tinted panel, dark mode or an image), where before the label showed as a box whenever its colour differed from what was behind the field. Core exports the `LoomiNotchController` behind it.
  
  Countries: in phone mode the label now floats whenever a dial code is shown or a number is filled in, so it no longer sits over the dial code.
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
- Updated dependencies [830d1cf]
  - @loomidev/core@1.7.0
  - @loomidev/input@1.7.0
  - @loomidev/select@1.7.0
  - @loomidev/filepicker@1.7.0
  - @loomidev/modal@1.7.0
  - @loomidev/icon@1.7.0
  - @loomidev/icons@1.7.0
  - @loomidev/notification@1.7.0
  - @loomidev/theme@1.7.0
  - @loomidev/tooltip@1.7.0

## 1.6.0

### Patch Changes

- Updated dependencies [8ab0692]
- Updated dependencies [8f3b9ff]
  - @loomidev/core@1.6.0
  - @loomidev/modal@1.6.0
  - @loomidev/select@1.6.0
  - @loomidev/theme@1.6.0
  - @loomidev/filepicker@1.6.0
  - @loomidev/icon@1.6.0
  - @loomidev/icons@1.6.0
  - @loomidev/input@1.6.0
  - @loomidev/notification@1.6.0
  - @loomidev/tooltip@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies [87e9358]
  - @loomidev/select@1.5.0
  - @loomidev/input@1.5.0
  - @loomidev/core@1.5.0
  - @loomidev/filepicker@1.5.0
  - @loomidev/icon@1.5.0
  - @loomidev/icons@1.5.0
  - @loomidev/modal@1.5.0
  - @loomidev/notification@1.5.0
  - @loomidev/theme@1.5.0
  - @loomidev/tooltip@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies [37cf31e]
  - @loomidev/modal@1.4.2
  - @loomidev/core@1.4.2
  - @loomidev/filepicker@1.4.2
  - @loomidev/icon@1.4.2
  - @loomidev/icons@1.4.2
  - @loomidev/input@1.4.2
  - @loomidev/notification@1.4.2
  - @loomidev/select@1.4.2
  - @loomidev/theme@1.4.2
  - @loomidev/tooltip@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/filepicker@1.4.1
  - @loomidev/icon@1.4.1
  - @loomidev/icons@1.4.1
  - @loomidev/input@1.4.1
  - @loomidev/modal@1.4.1
  - @loomidev/notification@1.4.1
  - @loomidev/select@1.4.1
  - @loomidev/theme@1.4.1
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
  - @loomidev/theme@1.4.0
  - @loomidev/filepicker@1.4.0
  - @loomidev/input@1.4.0
  - @loomidev/notification@1.4.0
  - @loomidev/select@1.4.0
  - @loomidev/icons@1.4.0
  - @loomidev/icon@1.4.0
  - @loomidev/modal@1.4.0
  - @loomidev/tooltip@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
- Updated dependencies [3dc2104]
- Updated dependencies [3dc2104]
  - @loomidev/core@1.3.2
  - @loomidev/input@1.3.2
  - @loomidev/modal@1.3.2
  - @loomidev/filepicker@1.3.2
  - @loomidev/icon@1.3.2
  - @loomidev/icons@1.3.2
  - @loomidev/notification@1.3.2
  - @loomidev/select@1.3.2
  - @loomidev/theme@1.3.2
  - @loomidev/tooltip@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/filepicker@1.3.1
  - @loomidev/icon@1.3.1
  - @loomidev/icons@1.3.1
  - @loomidev/input@1.3.1
  - @loomidev/modal@1.3.1
  - @loomidev/notification@1.3.1
  - @loomidev/select@1.3.1
  - @loomidev/theme@1.3.1
  - @loomidev/tooltip@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies [34b2e1f]
- Updated dependencies [e276c15]
- Updated dependencies [34b2e1f]
  - @loomidev/modal@1.3.0
  - @loomidev/select@1.3.0
  - @loomidev/core@1.3.0
  - @loomidev/icons@1.3.0
  - @loomidev/notification@1.3.0
  - @loomidev/filepicker@1.3.0
  - @loomidev/icon@1.3.0
  - @loomidev/input@1.3.0
  - @loomidev/theme@1.3.0
  - @loomidev/tooltip@1.3.0

## 1.2.0

### Patch Changes

- d981db2: On/off attributes set to `"false"` now look switched off as well: `block` on `<loomi-button>`, `no-clearing` on the form fields, `transparent` on `<loomi-table>`, `<loomi-profile-menu>`, `<loomi-filepicker>` and `<loomi-listview>`, `no-padding` on the accordion, `as-flex` on list items and `stacked` on avatars. A `<loomi-dropmenu-item radio="false">` is no longer unchecked along with the radio items in its group.
  
  Changing an on/off attribute to `"false"` after the page has loaded now switches off its styles too, on every component. For example, `<loomi-side-nav-item active="false">` no longer stays highlighted.
- Updated dependencies [d981db2]
  - @loomidev/core@1.2.0
  - @loomidev/filepicker@1.2.0
  - @loomidev/input@1.2.0
  - @loomidev/select@1.2.0
  - @loomidev/icon@1.2.0
  - @loomidev/icons@1.2.0
  - @loomidev/modal@1.2.0
  - @loomidev/notification@1.2.0
  - @loomidev/theme@1.2.0
  - @loomidev/tooltip@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/core@1.1.0
  - @loomidev/filepicker@1.1.0
  - @loomidev/icon@1.1.0
  - @loomidev/icons@1.1.0
  - @loomidev/input@1.1.0
  - @loomidev/modal@1.1.0
  - @loomidev/notification@1.1.0
  - @loomidev/select@1.1.0
  - @loomidev/theme@1.1.0
  - @loomidev/tooltip@1.1.0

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
  - @loomidev/notification@1.0.0
  - @loomidev/core@1.0.0
  - @loomidev/theme@1.0.0
  - @loomidev/icons@1.0.0
  - @loomidev/input@1.0.0
  - @loomidev/modal@1.0.0
  - @loomidev/filepicker@1.0.0
  - @loomidev/icon@1.0.0
  - @loomidev/select@1.0.0
  - @loomidev/tooltip@1.0.0

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/theme@0.18.0
  - @loomidev/core@0.18.0
  - @loomidev/filepicker@0.18.0
  - @loomidev/icon@0.18.0
  - @loomidev/input@0.18.0
  - @loomidev/modal@0.18.0
  - @loomidev/notification@0.18.0
  - @loomidev/select@0.18.0
  - @loomidev/tooltip@0.18.0
  - @loomidev/icons@0.18.0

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
  - @loomidev/select@0.17.0
  - @loomidev/input@0.17.0
  - @loomidev/filepicker@0.17.0
  - @loomidev/icon@0.17.0
  - @loomidev/modal@0.17.0
  - @loomidev/notification@0.17.0
  - @loomidev/tooltip@0.17.0
  - @loomidev/icons@0.17.0
  - @loomidev/theme@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/input@0.16.0
  - @loomidev/filepicker@0.16.0
  - @loomidev/icon@0.16.0
  - @loomidev/modal@0.16.0
  - @loomidev/notification@0.16.0
  - @loomidev/select@0.16.0
  - @loomidev/tooltip@0.16.0
  - @loomidev/icons@0.16.0
  - @loomidev/theme@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/input@0.15.0
  - @loomidev/select@0.15.0
  - @loomidev/filepicker@0.15.0
  - @loomidev/icons@0.15.0
  - @loomidev/theme@0.15.0
  - @loomidev/icon@0.15.0
  - @loomidev/modal@0.15.0
  - @loomidev/notification@0.15.0
  - @loomidev/tooltip@0.15.0

## 0.14.0

### Minor Changes

- edea592: On touch devices (`pointer: coarse`), form controls now render their text at 16px or more, so iOS Safari no longer zooms the page when a field takes focus. This covers every sized field (input, number, password, select, autocomplete, tag-input, datepicker, timepicker, countries, timezonepicker), the select, countries, timezone and emoji search boxes, textarea, otp, creditcard, filter-builder, command-palette, the chat composer, the text-editor surface and the data-grid's inputs and page-size select. Desktop sizes are unchanged. Pages can move the floor with `--loomi-control-touch-font-size` (default `1rem`). `<loomi-datepicker>` gains an `input` part for the displayed date.

### Patch Changes

- 9dd3ad5: Fix cramped spacing in the insert image/video/link modal (its form styles were lost when the modal moved to `<body>`), and register the missing `tag` and `document-text` icons used by its fields.
- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/filepicker@0.14.0
  - @loomidev/icon@0.14.0
  - @loomidev/input@0.14.0
  - @loomidev/modal@0.14.0
  - @loomidev/notification@0.14.0
  - @loomidev/select@0.14.0
  - @loomidev/tooltip@0.14.0
  - @loomidev/icons@0.14.0
  - @loomidev/theme@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [6f748ba]
- Updated dependencies [3fed1a7]
  - @loomidev/icons@0.13.0
  - @loomidev/core@0.13.0
  - @loomidev/filepicker@0.13.0
  - @loomidev/icon@0.13.0
  - @loomidev/input@0.13.0
  - @loomidev/modal@0.13.0
  - @loomidev/notification@0.13.0
  - @loomidev/select@0.13.0
  - @loomidev/tooltip@0.13.0
  - @loomidev/theme@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [7569d90]
- Updated dependencies [b16e5be]
  - @loomidev/filepicker@0.12.0
  - @loomidev/core@0.12.0
  - @loomidev/select@0.12.0
  - @loomidev/icon@0.12.0
  - @loomidev/input@0.12.0
  - @loomidev/modal@0.12.0
  - @loomidev/notification@0.12.0
  - @loomidev/tooltip@0.12.0
  - @loomidev/icons@0.12.0
  - @loomidev/theme@0.12.0

## 0.11.0

### Patch Changes

- fde1da3: `label` is now reflected to the attribute, so `label-position="inside"` can tell whether there is a label to make room for.
- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [f8d070d]
- Updated dependencies [367ff79]
- Updated dependencies [fde1da3]
- Updated dependencies [f8d070d]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
  - @loomidev/select@0.11.0
  - @loomidev/input@0.11.0
  - @loomidev/modal@0.11.0
  - @loomidev/filepicker@0.11.0
  - @loomidev/icon@0.11.0
  - @loomidev/notification@0.11.0
  - @loomidev/tooltip@0.11.0
  - @loomidev/icons@0.11.0
  - @loomidev/theme@0.11.0

## 0.10.0

### Minor Changes

- ee9d5a7: Cut what components cost a consumer bundle.
  
  - Icons load on demand. `@loomidev/icons` no longer inlines Heroicons: each icon is its own module, loaded the first time it renders, through the new `loomiIcon()` directive, `hasLoomiIcon()` and `loadLoomiIcon()`. `getLoomiIcon()` now returns only icons that are ready (registered, provided or already loaded). `import "@loomidev/icons/all"` restores the eager set. Components ship their own chrome icons statically via `provideLoomiIcons()`. The Heroicons set is now complete (324 icons per variant).
  - Iconsax and Untitled UI are opt-in: `import "@loomidev/icons/iconsax"` / `"@loomidev/icons/untitledui"`. Until then their names are unknown and `<loomi-icon>` falls back to its slot with a one-time console warning. `<loomi-text-editor>` registers the toolbar icons it uses, so it needs neither.
  - Every package declares `"sideEffects"` precisely, so bundlers tree-shake unused modules.
  - `@loomidev/button` safelists only the utility classes it builds at runtime; its compiled styles drop from 89 KB to 14 KB. The button is now about 8.4 KB min+gz including styles (was about 102 KB).
  - `LOOMI_CONTROL_SIZES` moved to core's `size` module (same export from `@loomidev/core`), so importing it no longer pulls in the field stylesheets.
  - Each README has a Bundle size section, and `pnpm check:bundle-size` reports every package's size in CI with a 10 KB hard limit on the button.
- 92bd99d: Insert content at the caret from your own controls.
  
  - `<loomi-text-editor>` gains `insertText(text)`, `insertHTML(html)` and `getSelection()`. The editor remembers its last selection, so inserts from an external toolbar land at the caret (or at the end if nothing was ever selected). New `customTools` property renders app-defined toolbar buttons with the built-in look and tooltip; clicking one calls its `run(editor)` and fires `loomi-tool` with `{ id, insertText, insertHTML }`. New `toolbar-start` and `toolbar-end` slots.
  - `<loomi-input>`, `<loomi-password>` and `<loomi-textarea>` gain `insertText(text)` (replaces the selection and fires `input`), plus `selectionStart`, `selectionEnd` and `setSelectionRange()` forwarded to the inner field.
  - Fixes in `<loomi-text-editor>`: toolbar commands fired `input` twice per edit. It read the selection from the host's root instead of its own shadow root, so in Chromium its link, embed and AI tools didn't see the selection, and in WebKit a saved selection couldn't be restored.
  - `@loomidev/core` exports the `insertTextAtCaret()` helper; `@loomidev/react` adds `onLoomiTool` to `TextEditor`.
- 29cce36: Form controls now follow the native value-and-events contract (documented in `@loomidev/core`'s README), so framework two-way bindings work on the tags directly.
  
  - `<loomi-select>` gains a settable `value` (comma-joined when `multiple`) and `values` (`string[]`), and fires `input` before `change` on every pick. Typing in its search box no longer fires `input` on the host, and a pick survives a later `data` swap.
  - `<loomi-checkbox>` and `<loomi-toggle>` expose a read-only `type` of `"checkbox"`, `<loomi-radio>` one of `"radio"`. All three fire `input` (with `checked` already updated) before `change`. Setting a radio's `checked` unchecks the rest of its group, as a native radio does.
  - `<loomi-otp>` gains a settable `value` and now fires `input` on each edit and `change` when focus leaves the boxes. Moving it in the DOM no longer clears the code.
  - `<loomi-datepicker>`, `<loomi-timepicker>` and `<loomi-slider>` turn their read-only `value` into a settable one. `<loomi-checkcards>` gains `value`/`values`. `<loomi-filepicker>` gains a native-style `value` (set `""` to clear). Each now fires `input` before `change` on user edits. The timepicker and checkcards honor `selected-value` changes after the first render, and the timepicker converts between 12- and 24-hour input.
  - `<loomi-input>`, `<loomi-password>`, `<loomi-textarea>`, `<loomi-number>`, `<loomi-autocomplete>`, `<loomi-tag-input>`, `<loomi-text-editor>` and `<loomi-slider>` fire exactly one `input` per edit (the inner field's native event used to leak through as a second one). Text fields re-sync when a listener rewrites `value` mid-edit.
  - `<loomi-text-editor>` fires `change` only when focus leaves after an edit, not on every blur. `<loomi-number>` no longer fires an extra `input` on commit unless the commit clamped the number. `<loomi-autocomplete>` commits typed free text with `change` on leaving the field. `<loomi-timepicker>` no longer fires `change` for a pick that leaves the time unchanged.
  - `@loomidev/react` wrappers gain `onInput` where the controls newly declare `input`.

### Patch Changes

- a0482d2: Form controls coerce an assigned `value` to a string like native inputs (`7` → `"7"`, `null`/`undefined` → `""`). `<loomi-input numeric>` used to throw `e.replace is not a function` and stop rendering when given a number. `<loomi-input>` also keeps rendering with the raw value, and logs a warning, if normalising it throws (e.g. a custom `dynamicMask`). `@loomidev/core` exports the shared `toControlValue()` helper.
- 0a62363: `insertText()`/`insertHTML()` with no prior selection now insert inside the last paragraph in Firefox, instead of after it.
- Updated dependencies [ee9d5a7]
- Updated dependencies [a0482d2]
- Updated dependencies [92bd99d]
- Updated dependencies [9f5d56f]
- Updated dependencies [29cce36]
  - @loomidev/core@0.10.0
  - @loomidev/filepicker@0.10.0
  - @loomidev/icon@0.10.0
  - @loomidev/icons@0.10.0
  - @loomidev/input@0.10.0
  - @loomidev/modal@0.10.0
  - @loomidev/notification@0.10.0
  - @loomidev/select@0.10.0
  - @loomidev/theme@0.10.0
  - @loomidev/tooltip@0.10.0

## 0.9.0

### Patch Changes

- Updated dependencies [c12e752]
  - @loomidev/notification@0.9.0
  - @loomidev/modal@0.9.0
  - @loomidev/filepicker@0.9.0
  - @loomidev/input@0.9.0
  - @loomidev/core@0.9.0
  - @loomidev/icon@0.9.0
  - @loomidev/select@0.9.0
  - @loomidev/theme@0.9.0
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
  - @loomidev/filepicker@0.8.0
  - @loomidev/input@0.8.0
  - @loomidev/modal@0.8.0
  - @loomidev/select@0.8.0
  - @loomidev/icon@0.8.0
  - @loomidev/notification@0.8.0
  - @loomidev/tooltip@0.8.0
  - @loomidev/theme@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
- Updated dependencies [c952b7d]
  - @loomidev/select@0.7.0
  - @loomidev/core@0.7.0
  - @loomidev/filepicker@0.7.0
  - @loomidev/icon@0.7.0
  - @loomidev/input@0.7.0
  - @loomidev/modal@0.7.0
  - @loomidev/notification@0.7.0
  - @loomidev/theme@0.7.0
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
  - @loomidev/icon@0.6.0
  - @loomidev/modal@0.6.0
  - @loomidev/select@0.6.0
  - @loomidev/tooltip@0.6.0
  - @loomidev/filepicker@0.6.0
  - @loomidev/input@0.6.0
  - @loomidev/notification@0.6.0
  - @loomidev/theme@0.6.0

## 0.5.0

### Patch Changes

- ec8801a: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.
- 87c5d42: Drop bogus events from the custom-elements manifests. A component that dispatches through
  a helper — `new CustomEvent(name, …)` — made the analyzer record an event literally called
  `name` (or `type`), which then showed up in editor completions and framework integrations.
  `pnpm cem` now prunes any event named after a dispatch variable, along with unnamed ones.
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
  - @loomidev/theme@0.5.0
  - @loomidev/core@0.5.0
  - @loomidev/filepicker@0.5.0
  - @loomidev/input@0.5.0
  - @loomidev/modal@0.5.0
  - @loomidev/select@0.5.0
  - @loomidev/icon@0.5.0
  - @loomidev/notification@0.5.0
  - @loomidev/tooltip@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/core@0.4.1
- @loomidev/filepicker@0.4.1
- @loomidev/icon@0.4.1
- @loomidev/input@0.4.1
- @loomidev/modal@0.4.1
- @loomidev/notification@0.4.1
- @loomidev/select@0.4.1
- @loomidev/theme@0.4.1
- @loomidev/tooltip@0.4.1

## 0.4.0

### Patch Changes

- 9344aad: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.
- 9344aad: Drop bogus events from the custom-elements manifests. A component that dispatches through
  a helper — `new CustomEvent(name, …)` — made the analyzer record an event literally called
  `name` (or `type`), which then showed up in editor completions and framework integrations.
  `pnpm cem` now prunes any event named after a dispatch variable, along with unnamed ones.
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
  - @loomidev/theme@0.4.0
  - @loomidev/core@0.4.0
  - @loomidev/filepicker@0.4.0
  - @loomidev/input@0.4.0
  - @loomidev/modal@0.4.0
  - @loomidev/select@0.4.0
  - @loomidev/icon@0.4.0
  - @loomidev/notification@0.4.0
  - @loomidev/tooltip@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/core@0.3.0
- @loomidev/filepicker@0.3.0
- @loomidev/icon@0.3.0
- @loomidev/input@0.3.0
- @loomidev/modal@0.3.0
- @loomidev/notification@0.3.0
- @loomidev/select@0.3.0
- @loomidev/theme@0.3.0
- @loomidev/tooltip@0.3.0

## 0.2.0

### Minor Changes

- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.

- dfa040a: Added an `uploadHandler` property and a `no-file-upload` attribute to
  `<loomi-text-editor>`, so a file picked in the image or video embed dialog no longer has
  to be inlined as a `data:` URL.

  Set `editor.uploadHandler = async (file, kind) => url` to upload the file yourself and
  insert the returned URL instead. `kind` is `"image"` or `"video"`, so images and video can
  be routed to different endpoints with different validation. Without a handler the previous
  `data:` URL behavior is unchanged.

  This matters for any app that sanitizes editor HTML on save: a media allowlist of
  `http`/`https` strips a `data:` URL outright, so the author's image would vanish with no
  explanation, and nothing could track which uploads a document referenced. If the handler
  rejects or resolves `undefined`, nothing is inserted, the dialog stays open, and the
  failure is surfaced as a `<loomi-notification>` error toast rather than being swallowed.

  `no-file-upload` hides the picker in both embed dialogs, leaving URL entry only, for apps
  that accept media library URLs exclusively.

### Patch Changes

- 505ea39: Replace raw gray ramps and `#ffffff` fallbacks with semantic Loomi surface, border, and
  on-primary text tokens so components respect dark mode and theme overrides consistently.
- 5644747: Make the vertical spacing below form fields themeable via a new `--loomi-field-spacing`
  token (default `1rem`). Stacked fields already shipped this margin on most components but not
  all — it's now consistent across every stacked field and overridable from `:root`:

  ```css
  :root {
    --loomi-field-spacing: 0; /* own field spacing yourself, e.g. via a flex/grid gap container */
  }
  ```

  `datepicker` and `timepicker` previously had no bottom margin and now match the other
  fields (a 1rem gap by default). `otp` (standalone/centered) and `colorpicker` (an inline
  swatch) intentionally keep no field margin. The per-instance `no-clearing` escape hatch is
  unchanged.

- Updated dependencies [f4689e1]
- Updated dependencies [697386a]
- Updated dependencies [0b73a79]
- Updated dependencies [697386a]
- Updated dependencies [7d35f2f]
- Updated dependencies [8f0bc31]
- Updated dependencies [fe159c4]
- Updated dependencies [0b97dfb]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [505ea39]
- Updated dependencies [697386a]
- Updated dependencies [49b905b]
- Updated dependencies [5644747]
- Updated dependencies [e1e36b7]
  - @loomidev/filepicker@0.2.0
  - @loomidev/core@0.2.0
  - @loomidev/icon@0.2.0
  - @loomidev/input@0.2.0
  - @loomidev/modal@0.2.0
  - @loomidev/notification@0.2.0
  - @loomidev/select@0.2.0
  - @loomidev/theme@0.2.0
  - @loomidev/tooltip@0.2.0
