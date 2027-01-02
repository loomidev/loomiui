# @loomidev/tag

## 1.8.1

### Patch Changes

- @loomidev/core@1.8.1
  - @loomidev/icon@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [89f4731]
- Updated dependencies [be7ab1b]
  - @loomidev/core@1.8.0
  - @loomidev/icon@1.8.0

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
  - @loomidev/icon@1.7.0

## 1.6.0

### Patch Changes

- 8f3b9ff: Faint tags are readable in dark mode. Their light tint and dark text stayed the same on a dark page; they now use a dark tint with light text. Chips in tag inputs, icon badges and checkcards that use the same soft colours change the same way. Light mode is unchanged.
  
  New `--loomi-page-*` tokens for your own page CSS: `--loomi-page-text`, `--loomi-page-text-secondary`, `--loomi-page-text-muted`, `--loomi-page-text-faint`, `--loomi-page-surface`, `--loomi-page-surface-muted`, `--loomi-page-border` and `--loomi-page-border-subtle`. Unlike raw ramp steps such as `--loomi-gray-600`, they switch with dark mode. They are in the theme's `defaults.css`, which page CSS already imports to use the ramp steps.
  
  The theme, core, table, data grid and autocomplete READMEs now cover the page tokens, `collectTabbable`, keyboard sorting, the CSV formula guard and `required`.
- Updated dependencies [8ab0692]
- Updated dependencies [8f3b9ff]
  - @loomidev/core@1.6.0
  - @loomidev/icon@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/core@1.5.0
  - @loomidev/icon@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/core@1.4.2
  - @loomidev/icon@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies [45959a5]
- Updated dependencies [5ad187a]
  - @loomidev/core@1.4.1
  - @loomidev/icon@1.4.1

## 1.4.0

### Patch Changes

- 10d9d17: Coloured text, selected items and faint alerts are now readable in dark mode. Text in the primary or error colour is lighter on dark surfaces, and selected items get a dark tint instead of a near-white one. Light mode looks the same.
- Updated dependencies [579f4b3]
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
  - @loomidev/core@1.4.0
  - @loomidev/icon@1.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [db66329]
  - @loomidev/core@1.3.2
  - @loomidev/icon@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies [0e28b80]
  - @loomidev/core@1.3.1
  - @loomidev/icon@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies [e276c15]
  - @loomidev/core@1.3.0
  - @loomidev/icon@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies [d981db2]
  - @loomidev/core@1.2.0
  - @loomidev/icon@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/core@1.1.0
  - @loomidev/icon@1.1.0

## 1.0.0

### Patch Changes

- Updated dependencies [c2403f9]
- Updated dependencies [c50fb32]
- Updated dependencies [ce3b7a4]
- Updated dependencies [82a1093]
  - @loomidev/core@1.0.0
  - @loomidev/icon@1.0.0

## 0.18.0

### Patch Changes

- Updated dependencies [fb65035]
  - @loomidev/core@0.18.0
  - @loomidev/icon@0.18.0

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
  - @loomidev/icon@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [c5d5c07]
  - @loomidev/core@0.16.0
  - @loomidev/icon@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [f689dc6]
  - @loomidev/core@0.15.0
  - @loomidev/icon@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [edea592]
  - @loomidev/core@0.14.0
  - @loomidev/icon@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [3fed1a7]
  - @loomidev/core@0.13.0
  - @loomidev/icon@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [b16e5be]
  - @loomidev/core@0.12.0
  - @loomidev/icon@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [fde1da3]
- Updated dependencies [e1723dc]
- Updated dependencies [624cfc1]
  - @loomidev/core@0.11.0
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
  - @loomidev/core@0.10.0
  - @loomidev/icon@0.10.0

## 0.9.0

### Patch Changes

- @loomidev/core@0.9.0
  - @loomidev/icon@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [661d4c0]
- Updated dependencies [d48fb64]
  - @loomidev/core@0.8.0
  - @loomidev/icon@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [c952b7d]
  - @loomidev/core@0.7.0
  - @loomidev/icon@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
- Updated dependencies [fd109c2]
  - @loomidev/core@0.6.0
  - @loomidev/icon@0.6.0

## 0.5.0

### Minor Changes

- 450d1d3: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- ae725e5: Deepen component test coverage. Eleven packages that carried one to three smoke tests now
  cover their actual behavior: pagination's page arithmetic, boundary clamping and ellipsis
  collapsing; accordion's single-open and multi-open semantics; autocomplete's filtering,
  arrow-key wrapping and Enter selection; rating, toggle, textarea, number and tag form
  participation; tooltip placement; and listview and statistic rendering.

  One case documents behavior that was previously untested and is easy to trip over:
  `<loomi-tags>` ties selection to form participation, so an instance without a `name`
  ignores `selected-value` and marks nothing selectable.

- ec8801a: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.
- Updated dependencies [450d1d3]
- Updated dependencies [d3bc58c]
- Updated dependencies [ec8801a]
- Updated dependencies [7227978]
- Updated dependencies [742f156]
  - @loomidev/core@0.5.0
  - @loomidev/icon@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/core@0.4.1
- @loomidev/icon@0.4.1

## 0.4.0

### Minor Changes

- 9344aad: Export a typed `EventMap` (and named detail interfaces) from fourteen more component
  packages. `@loomidev/react` derives each `on*` callback's type from these, so events on
  these components now carry a typed `detail` instead of falling back to `any`.

### Patch Changes

- 9344aad: Deepen component test coverage. Eleven packages that carried one to three smoke tests now
  cover their actual behavior: pagination's page arithmetic, boundary clamping and ellipsis
  collapsing; accordion's single-open and multi-open semantics; autocomplete's filtering,
  arrow-key wrapping and Enter selection; rating, toggle, textarea, number and tag form
  participation; tooltip placement; and listview and statistic rendering.

  One case documents behavior that was previously untested and is easy to trip over:
  `<loomi-tags>` ties selection to form participation, so an instance without a `name`
  ignores `selected-value` and marks nothing selectable.

- 9344aad: Restore every form-associated control to its initial state through native form resets,
  document submitted value formats, and add generated React 18 and React 19 JSX types.
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
- Updated dependencies [9344aad]
  - @loomidev/core@0.4.0
  - @loomidev/icon@0.4.0

## 0.3.0

### Patch Changes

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

### Patch Changes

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
- Updated dependencies [7d35f2f]
- Updated dependencies [8f0bc31]
- Updated dependencies [fe159c4]
- Updated dependencies [697386a]
- Updated dependencies [263ce12]
- Updated dependencies [697386a]
- Updated dependencies [e1e36b7]
  - @loomidev/core@0.2.0
  - @loomidev/icon@0.2.0
