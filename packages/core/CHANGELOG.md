# @loomidev/core

## 1.8.1

### Patch Changes

- @loomidev/theme@1.8.1

## 1.8.0

### Minor Changes

- 89f4731: Phone mode gets `validate-length`: a number shorter than the country's usual format is marked incomplete and blocks the form. The message is translated in all nine locales.

### Patch Changes

- be7ab1b: In dark mode, accent text on a tint (faint tags and similar) is a little lighter, so it keeps 4.5:1 contrast with brand palettes too.
- Updated dependencies [be7ab1b]
  - @loomidev/theme@1.8.0

## 1.7.0

### Minor Changes

- 830d1cf: Fields: a label that floats onto the top border now sits in a gap cut out of the border, instead of painting a background to hide it. Fields look right on any background (a card, a tinted panel, dark mode or an image), where before the label showed as a box whenever its colour differed from what was behind the field. Core exports the `LoomiNotchController` behind it.
  
  Countries: in phone mode the label now floats whenever a dial code is shown or a number is filled in, so it no longer sits over the dial code.
- 830d1cf: Form controls: a value set from script is sent with the form straight away, as with a native field. Before, `new FormData(form)` or a submit on the next line still sent the old value until the control had rendered, and `<loomi-tags>` ignored a `selected-value` set after it loaded. As with native fields, a script set fires no `input` or `change` event.
  
  Every form control has a read-only `formValue`: exactly what it sends with its form, as a string, an array when it sends several entries, or `null` when it sends nothing. Core exports the helpers behind it, `attachFormInternals`, `readFormValue` and `submitValueOnSet`.
  
  Tags: `single` makes a group a radio-style choice of one tag that submits one value, with arrow-key navigation. Choosable tags can now be reached with Tab and toggled with Space or Enter, and screen readers hear them as checkboxes or radios. `<loomi-tags>` gains `value` and `values`. A tag with `href` is a real link, `current` marks the current page (`aria-current="page"`), and `scrollable` keeps a row of tags on one line that scrolls sideways with the current tag in view.
  
  Countries: phone mode submits the number in E.164 form (`+233244123456`), without formatting or a leading trunk `0`. Typing or pasting a number with its country code picks that country, and so does setting `value` to an E.164 number. A bare `+44` number now resolves to the United Kingdom rather than Guernsey.

### Patch Changes

- 830d1cf: Escape closes one layer at a time. With a select, autocomplete or other popup open inside a modal or drawer, Escape now closes just that popup and leaves the modal open. Fields mark the Escape they use (`preventDefault()`), and modals and drawers ignore an Escape that is already marked.
  
  Modal: `open` in the markup opens the modal as soon as it loads, the same way `show()` does. A new `form` attribute names a form by id: OK checks that form is valid, keeps the modal open while it isn't, then submits it.
  
  Autocomplete: options can be written as `<option>` children (with `data-description` and `data-image`), and the list follows changes to them. A new `strict` attribute only accepts an option from the list. The README now documents `name` and what is submitted: the picked option's value, or the typed text.
  
  Theme switcher: a new `preload.js` classic script applies the saved theme before first paint, so dark pages no longer flash light. The same code is exported as `themePreloadScript`, and the storage key and values are documented, with the key exported as `LOOMI_THEME_STORAGE_KEY`.
  
  Checkcards: the README shows how to lay cards out in a grid.
- @loomidev/theme@1.7.0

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
- Updated dependencies [8f3b9ff]
  - @loomidev/theme@1.6.0

## 1.5.0

### Patch Changes

- @loomidev/theme@1.5.0

## 1.4.2

### Patch Changes

- @loomidev/theme@1.4.2

## 1.4.1

### Patch Changes

- 45959a5: Fix controls that stayed disabled after `disabled` was set back to `false`. A button disabled while a form was being sent, for example, couldn't be pressed again. This affected buttons and every form control when `disabled` is set as a property, which is how React, Vue and Angular set it.
- 5ad187a: Server-rendered components now show a value changed before they hydrate in production builds too. The earlier fix only worked with Lit's development build, so in production a `<loomi-select>` could submit the new value while still showing the old one.
- @loomidev/theme@1.4.1

## 1.4.0

### Minor Changes

- 579f4b3: Add `<loomi-code-block>` for displaying source code. It highlights HTML, Astro, CSS, JavaScript, TypeScript, JSON, PHP, Bash, SQL, Python, YAML and diffs without a third-party highlighter, and takes a `highlighter` function if you'd rather use Prism or Shiki. It has a header with the filename, language and a copy button, plus `line-numbers`, `highlight-lines="2,4-6"` and `wrap`. Colors come from the theme, so they follow dark mode.

### Patch Changes

- 10d9d17: Coloured text, selected items and faint alerts are now readable in dark mode. Text in the primary or error colour is lighter on dark surfaces, and selected items get a dark tint instead of a near-white one. Light mode looks the same.
- 10d9d17: Dark mode now works in Safari and Firefox. Components used to switch their dark colours with `:host-context(.dark)`, which only Chromium supports, so on a dark page in those browsers inputs, selects, buttons and other surfaces stayed white. Core now adds the dark values to the page once, and every component, including ones nested inside other components, picks them up in all browsers. A section with its own `--loomi-primary-*` colours keeps them in dark mode too.
- Updated dependencies [10d9d17]
- Updated dependencies [10d9d17]
  - @loomidev/theme@1.4.0

## 1.3.2

### Patch Changes

- db66329: Server-rendered components now show attributes the page changed before their code loaded (an inline script setting `selected-value`, say). Lit's hydration used to keep the server's HTML for the old value.
- @loomidev/theme@1.3.2

## 1.3.1

### Patch Changes

- 0e28b80: A value a script changes after a server-rendered component loads, but before it hydrates, is now shown with Lit's own hydration support too, not only with `@loomidev/ssr/hydrate`. The component renders afresh in that case instead of keeping the server's HTML. `@loomidev/ssr/hydrate` is now the same as Lit's import.
- @loomidev/theme@1.3.1

## 1.3.0

### Minor Changes

- e276c15: - Table: `clickable` rows are focusable and fire `loomi-row-click` on Enter or Space. New `rowHref` links each row (cancelable through `loomi-row-click`, which now carries `href`).
  - Modal: closes and is removed when the place it came from leaves the page while it's open, so it no longer sits over the next route with scrolling locked. `OverlayReparent` takes an `onOriginGone` callback for this.
  - Map: tiles now cover the whole visible drawing, not just the viewBox. New `bounds`, `padding` and `max-tile-zoom`. Selectable regions are one tab stop, with arrow keys, Home and End between them.

### Patch Changes

- @loomidev/theme@1.3.0

## 1.2.0

### Patch Changes

- d981db2: On/off attributes set to `"false"` now look switched off as well: `block` on `<loomi-button>`, `no-clearing` on the form fields, `transparent` on `<loomi-table>`, `<loomi-profile-menu>`, `<loomi-filepicker>` and `<loomi-listview>`, `no-padding` on the accordion, `as-flex` on list items and `stacked` on avatars. A `<loomi-dropmenu-item radio="false">` is no longer unchecked along with the radio items in its group.
  
  Changing an on/off attribute to `"false"` after the page has loaded now switches off its styles too, on every component. For example, `<loomi-side-nav-item active="false">` no longer stays highlighted.
- @loomidev/theme@1.2.0

## 1.1.0

### Patch Changes

- @loomidev/theme@1.1.0

## 1.0.0

### Major Changes

- 82a1093: 1.0 API cleanup (breaking):
  
  - Component-specific events are now `loomi-*`: `loomi-modal` fires `loomi-open`, `loomi-close`, `loomi-ok`, `loomi-cancel`; `loomi-drawer`, `loomi-fab` and `loomi-floating-panel` fire `loomi-open`/`loomi-close`; `loomi-alert` and `loomi-tag` fire `loomi-close`; `loomi-empty-state` fires `loomi-action`. Native-style events (`input`, `change`, `click`, media events) are unchanged.
  - Removed the snake_case attribute aliases from `loomi-table`, `loomi-pagination` and `loomi-calendar` (`page_size`, `show_total`, `show_weekends`, …). Use the kebab-case attributes.
  - `loomi-table`: `groupby` is now `group-by`, and `onclick` is now `empty-action`.
  - `loomi-video`: the `crossOrigin` attribute is now `crossorigin`, matching `<video>`.
  - Internal state no longer appears as attributes in `custom-elements.json`, the React wrappers or the MCP docs.
  - One meaning per attribute name:
    - `loomi-bottom-nav`: `active` is now `value` (the active item's value). `active` on `loomi-bottom-nav-item` is unchanged.
    - `loomi-progress-step`: the `error` boolean is now `invalid` (`state="error"` still works).
    - `loomi-otp`: `separator` is now `show-separator`; `mask` is removed (use `hide-digits`).
    - `loomi-table`: `divider` is now `divider-style`.
    - `loomi-sortable`: `animation` is now `animation-duration`.
    - `loomi-tag`: `icon-position` takes `left`/`right` (was `prefix`/`suffix`), and `can-close` is now `show-close-icon`.
    - `loomi-timepicker`: `format` is now `hour-format`.
  - Every boolean attribute now accepts `="false"` (and `"0"`) to switch it off. Before, about 30 attributes such as `show-dot`, `has-shadow` on `loomi-contact-card` and `hide-after-click` treated `="false"` as on. The converter is exported from `@loomidev/core` as `booleanAttribute`.
  - `custom-elements.json` now documents 114 `--loomi-*` CSS custom properties and the missing slots on `loomi-side-nav`, `loomi-side-nav-item` and `loomi-chat-message`. Attributes that had no declared type now have one, so the React types are no longer `any`.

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
- ce3b7a4: - New library-wide `loomi-navigate` event. Every component that renders or follows a same-origin link fires it (bubbling, composed, cancelable, `detail: { href, originalEvent }`) before the browser navigates, so any client-side router can take over with one `document` listener. Modified clicks, `target="_blank"`, `download` and cross-origin links are left alone. `loomiNavigate(host, href)` in `@loomidev/core` does the same for navigation started from script.
  - `loomi-button`: new `inverse` attribute for dark surfaces, tunable with `--loomi-button-inverse-fg`, `--loomi-button-inverse-on-fg` and `--loomi-button-inverse-hover`.

### Patch Changes

- c2403f9: Fixes for gaps found while building an app with LoomiUI:
  
  - `loomi-data-grid`: the rows-per-page select now shows the actual `page-size`; new `page-size-options` attribute (comma-separated); footer text is translatable (`dataGrid.previous`, `next`, `pageOf`, `rowCount`, `pageSizeOption`).
  - `loomi-tabs`: changing a tab's `active`, `label`, `icon`, `disabled` or `url` after first render now updates the heading bar, so frameworks can patch tabs in place.
  - `loomi-statistic`: no longer renders twice on first update.
  - `loomi-checkbox`, `loomi-radio`, `loomi-toggle`: the error message sits under the control instead of beside a long label.
  - Theme: `--loomi-font-sans` set on `:root` now reaches every component.
  - `@loomidev/icons`: under the `node` export condition (SSR), every Heroicon is registered up front, so named icons appear in server-rendered HTML.
- Updated dependencies [c2403f9]
- Updated dependencies [c50fb32]
  - @loomidev/theme@1.0.0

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
  - @loomidev/theme@0.18.0

## 0.17.0

### Minor Changes

- 0eb3327: - **Security:** `loomi-card` and `loomi-contact-card` no longer run a `url` ending in `)` as JavaScript. Breaking if you relied on it: listen for `click` instead.
  - `loomi-card`, `loomi-contact-card` and `loomi-statistic` render `url` as a real `<a href>` (with a new `target`), and select's `empty-action-url` is a real link. They can be opened in a new tab and work without JavaScript. `loomi-contact-card` no longer navigates twice.
  - A disabled `<fieldset>` now disables every LoomiUI form control inside it.
  - Back/forward navigation and browser autofill now restore LoomiUI field values.
  - `loomi-select multiple`, `loomi-checkcards` (when `max` isn't 1) and `loomi-tags` submit one form entry per value, like a native `<select multiple>`, instead of one comma-joined value. Breaking for servers that split the comma string: read the repeated entries (or name the field `tags[]` in PHP/Laravel).
  - Every form control now takes `error` for a server-supplied message. New in core: `LoomiFieldErrorController`, `multiValueFormValue()` and `isDisabled`.

### Patch Changes

- @loomidev/theme@0.17.0

## 0.16.0

### Minor Changes

- c5d5c07: - Form controls now update their form value before firing `input` and `change`, so `new FormData(form)` or `form.requestSubmit()` inside a listener sees the new value. Before, `loomi-number`'s stepper, `loomi-input`, `loomi-textarea`, `loomi-checkbox` and `loomi-toggle` (among others) reported the previous value until the next microtask. The fix lives in `LoomiElement`, so it covers every control.
  - `loomi-input` takes `prefix-name` / `suffix-name` to submit the selected dropdown affix with the form, and `prefix-options` / `suffix-options` accept `{ value, label }` pairs (or a value-to-label object) so an id can be submitted while a label is shown.

### Patch Changes

- @loomidev/theme@0.16.0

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
  - @loomidev/theme@0.15.0

## 0.14.0

### Minor Changes

- edea592: On touch devices (`pointer: coarse`), form controls now render their text at 16px or more, so iOS Safari no longer zooms the page when a field takes focus. This covers every sized field (input, number, password, select, autocomplete, tag-input, datepicker, timepicker, countries, timezonepicker), the select, countries, timezone and emoji search boxes, textarea, otp, creditcard, filter-builder, command-palette, the chat composer, the text-editor surface and the data-grid's inputs and page-size select. Desktop sizes are unchanged. Pages can move the floor with `--loomi-control-touch-font-size` (default `1rem`). `<loomi-datepicker>` gains an `input` part for the displayed date.

### Patch Changes

- @loomidev/theme@0.14.0

## 0.13.0

### Minor Changes

- 3fed1a7: **Breaking:** `@loomidev/core` now bundles only the English locale. Every other built-in locale is its own chunk, loaded on demand: `setLoomiLocale("fr")` imports it (and its base, e.g. `fr` for `fr-CA`) once, then switches, and now returns a promise that resolves when it has. Connected components re-render when the locale switches or a locale a component names in its `locale` attribute finishes loading. `builtinTranslations` is now a map of loaders, `loomiTranslations` holds only the locales loaded or registered so far, and the new `loadLoomiLocale()` preloads a locale without switching. `defineLoomiTranslations()` works as before, and its overrides stay on top of a built-in locale that loads later. An unknown locale falls back to English without a request.

### Patch Changes

- @loomidev/theme@0.13.0

## 0.12.0

### Minor Changes

- b16e5be: `label-position="top"` on select, datepicker, timepicker, autocomplete, tag-input, number and otp: a plain label above the field, outside its border, rendered like `<loomi-input label-position="top">` and naming the control's trigger. The datepicker and timepicker fields are now focusable buttons that open with Enter, Space or ArrowDown. Core exports `loomiTopLabel()`, `TOP_LABEL_ID` and `fieldTopLabelStyles`.

### Patch Changes

- @loomidev/theme@0.12.0

## 0.11.0

### Minor Changes

- fde1da3: Visual fix: `<loomi-datepicker>` and `<loomi-timepicker>` labels now float onto the field's top border like `<loomi-input>` and `<loomi-select>`, and `label-position="inside"` lines up across every form control. `label-position="inside"` no longer reserves label space when `label` is empty, and an empty `<loomi-tag-input>` now matches the other controls' height. `@loomidev/core` adds `fieldLabelStyles`.
- e1723dc: `<loomi-input>`, `<loomi-password>` and `<loomi-textarea>` can now be named from outside: `accessible-label` names a field with no visible `label`, and `label-position="top"` renders the label above the field, outside its border, still tied to the inner control.

### Patch Changes

- 624cfc1: `<loomi-sortable>` rows can now be your own light-DOM markup: direct children with a `data-id`. Buttons, links, badges and rich content inside a row keep working and keep page styles. With `has-handle`, only the handle starts a drag; without one, drags starting on interactive elements are ignored. Rows reorder with mouse, touch (via the handle) and keyboard (Alt+Arrow, or Space to pick up / move / drop), announced through a live region, and `loomi-reorder` reports the data-ids. The DOM is never reordered, so treat the event as the source of truth. `items` keeps working.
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
- a0482d2: Form controls coerce an assigned `value` to a string like native inputs (`7` → `"7"`, `null`/`undefined` → `""`). `<loomi-input numeric>` used to throw `e.replace is not a function` and stop rendering when given a number. `<loomi-input>` also keeps rendering with the raw value, and logs a warning, if normalising it throws (e.g. a custom `dynamicMask`). `@loomidev/core` exports the shared `toControlValue()` helper.
- 92bd99d: Insert content at the caret from your own controls.
  
  - `<loomi-text-editor>` gains `insertText(text)`, `insertHTML(html)` and `getSelection()`. The editor remembers its last selection, so inserts from an external toolbar land at the caret (or at the end if nothing was ever selected). New `customTools` property renders app-defined toolbar buttons with the built-in look and tooltip; clicking one calls its `run(editor)` and fires `loomi-tool` with `{ id, insertText, insertHTML }`. New `toolbar-start` and `toolbar-end` slots.
  - `<loomi-input>`, `<loomi-password>` and `<loomi-textarea>` gain `insertText(text)` (replaces the selection and fires `input`), plus `selectionStart`, `selectionEnd` and `setSelectionRange()` forwarded to the inner field.
  - Fixes in `<loomi-text-editor>`: toolbar commands fired `input` twice per edit. It read the selection from the host's root instead of its own shadow root, so in Chromium its link, embed and AI tools didn't see the selection, and in WebKit a saved selection couldn't be restored.
  - `@loomidev/core` exports the `insertTextAtCaret()` helper; `@loomidev/react` adds `onLoomiTool` to `TextEditor`.
- 9f5d56f: Pressing Enter in a single-line field now submits its form, following the HTML spec's implicit submission. `<loomi-input>`, `<loomi-password>`, `<loomi-number>`, `<loomi-otp>` (once complete) and `<loomi-autocomplete>` (when no suggestion is highlighted) activate the form's default button, whether native or `<loomi-button can-submit>`. With no submit button they submit the form directly when it has only one text-like field. Validation runs and `submit` fires once. The Enter that commits an IME composition is ignored. Opt out per field with `no-implicit-submit`. `@loomidev/core` exports the shared `implicitlySubmit()` helper. `<loomi-autocomplete>` no longer opens its list on Enter inside a form.
- 29cce36: Form controls now follow the native value-and-events contract (documented in `@loomidev/core`'s README), so framework two-way bindings work on the tags directly.
  
  - `<loomi-select>` gains a settable `value` (comma-joined when `multiple`) and `values` (`string[]`), and fires `input` before `change` on every pick. Typing in its search box no longer fires `input` on the host, and a pick survives a later `data` swap.
  - `<loomi-checkbox>` and `<loomi-toggle>` expose a read-only `type` of `"checkbox"`, `<loomi-radio>` one of `"radio"`. All three fire `input` (with `checked` already updated) before `change`. Setting a radio's `checked` unchecks the rest of its group, as a native radio does.
  - `<loomi-otp>` gains a settable `value` and now fires `input` on each edit and `change` when focus leaves the boxes. Moving it in the DOM no longer clears the code.
  - `<loomi-datepicker>`, `<loomi-timepicker>` and `<loomi-slider>` turn their read-only `value` into a settable one. `<loomi-checkcards>` gains `value`/`values`. `<loomi-filepicker>` gains a native-style `value` (set `""` to clear). Each now fires `input` before `change` on user edits. The timepicker and checkcards honor `selected-value` changes after the first render, and the timepicker converts between 12- and 24-hour input.
  - `<loomi-input>`, `<loomi-password>`, `<loomi-textarea>`, `<loomi-number>`, `<loomi-autocomplete>`, `<loomi-tag-input>`, `<loomi-text-editor>` and `<loomi-slider>` fire exactly one `input` per edit (the inner field's native event used to leak through as a second one). Text fields re-sync when a listener rewrites `value` mid-edit.
  - `<loomi-text-editor>` fires `change` only when focus leaves after an edit, not on every blur. `<loomi-number>` no longer fires an extra `input` on commit unless the commit clamped the number. `<loomi-autocomplete>` commits typed free text with `change` on leaving the field. `<loomi-timepicker>` no longer fires `change` for a pick that leaves the time unchanged.
  - `@loomidev/react` wrappers gain `onInput` where the controls newly declare `input`.

### Patch Changes

- Updated dependencies [ee9d5a7]
  - @loomidev/theme@0.10.0

## 0.9.0

### Patch Changes

- @loomidev/theme@0.9.0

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
- d48fb64: Add an `arrowAnchor` property to `<loomi-dropmenu>`: the panel aligns to that element instead of the whole trigger, so its arrow lands right on it (the trigger still decides whether the panel opens below or flips above). It's re-measured on every placement, so it stays correct when the panel flips up or swaps alignment. `<loomi-profile-menu>` now positions its menu from the chevron (from the avatar + chevron pair when compact), so the caret sits under the chevron with either `placement`. `positionFloatingPanel()` gains an `alignTo` option to support this.

### Patch Changes

- @loomidev/theme@0.8.0

## 0.7.0

### Patch Changes

- c952b7d: A table wider than its container now makes its scroll box a focusable, labelled `role="region"` with a visible focus ring, so keyboard users can reach it and scroll with the arrow keys (axe `scrollable-region-focusable`). It reverts to a plain box once the table fits. Name it with the new `aria-label` attribute, else the host `title`, else the localized "Scrollable table" (new `table.scrollRegion` key in core's locales). The scroll box is exposed as `part="scroll"`.
- @loomidev/theme@0.7.0

## 0.6.0

### Minor Changes

- fd109c2: Add `anchorFloatingPanel(anchor, panel, placement)`, which opens a dropdown panel in the top layer, places it against its anchor, and keeps it attached on scroll and resize. Components use it so their panels never make a modal or other `overflow` container scroll.
- fd109c2: Field-style components now read their border width from `--loomi-control-border-width` (default `2px`), so a theme can thin every field's border from `:root`.

### Patch Changes

- @loomidev/theme@0.6.0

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

- d3bc58c: Preserve regional translation registrations and resolve missing messages through the
  regional locale, its base language, and English. Template interpolation also handles
  overlapping parameter names such as `:page` and `:pages` independently.
- Updated dependencies [450d1d3]
  - @loomidev/theme@0.5.0

## 0.4.1

### Patch Changes

- @loomidev/theme@0.4.1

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

- 9344aad: Preserve regional translation registrations and resolve missing messages through the
  regional locale, its base language, and English. Template interpolation also handles
  overlapping parameter names such as `:page` and `:pages` independently.
- Updated dependencies [9344aad]
  - @loomidev/theme@0.4.0

## 0.3.0

### Patch Changes

- @loomidev/theme@0.3.0

## 0.2.0

### Minor Changes

- 697386a: `onClickOutside()` now closes on a right-click outside as well as a left-click. It only
  watched `click`, so right-clicking elsewhere left an open dropmenu, select, popover,
  picker or drawer sitting there — under the browser's own context menu, or under whatever
  menu the right-click opened — which reads as a stuck panel. Every component built on the
  helper inherits the fix.

  `<loomi-context-menu>` had been carrying its own document-level `contextmenu` listener to
  work around this; it now relies on the shared helper instead.

- 0b73a79: Add `<loomi-creditcard>`, a flippable credit-card input with cardholder name, number,
  expiry, and CVC fields. The network logo (Visa, Mastercard, Amex, Discover, Diners Club,
  JCB, UnionPay, Maestro) is detected live from the number's prefix and shown alongside a
  contactless-payment glyph on the front face; an edge button flips the card to its back to
  enter the CVC. `@loomidev/core` gains matching `creditcard.*` translations across all
  built-in locales.
- 697386a: `<loomi-dropmenu>`'s panel is no longer clipped by an ancestor's `overflow`. It was
  `position: absolute` inside its own host, so a menu opened from a row near the bottom of a
  scrolling table was cut off or invisible, with no way to scroll it back — which is why
  row-level action menus had to be hand-rolled with a panel teleported to `<body>`. The
  panel is now promoted to the top layer with the popover API and positioned against the
  viewport with core's `positionFloatingPanel()`, the same mechanism `<loomi-split-button>`
  uses. Browsers without popover support fall back to plain `position: fixed`.

  Two behavior changes come with it. The panel now flips above the trigger when there isn't
  room below (the arrow moves to its underside to keep pointing at the trigger, and the
  entrance animation rises instead of dropping), and `placement` is now a preference rather
  than a guarantee: a panel that would leave the viewport still swaps its alignment. The
  existing `auto`/`left`/`right` values are unchanged in meaning — `left`/`right` still pick
  which edge of the panel lines up with the trigger — and `placement` additionally accepts
  the shared `bottom-start`/`bottom-end`/`top-start`/`top-end` names the library's other
  floating panels use, which also choose the side the panel opens on.

  `<loomi-dropmenu>` also gains `show()`, `hide()`, an `isOpen` getter, and
  `focus()`/`blur()` that forward to the trigger. The trigger is a `<button>` in the shadow
  root, so the inherited `focus()` was a silent no-op — leaving a consumer no way to hand
  focus back to a row's menu button, which is the other reason row menus were being
  hand-rolled.

  The panel is exposed as the `menu` part. `--loomi-dropmenu-arrow-inset` now means the
  closest the arrow may come to either corner: the arrow is aimed at the trigger's center
  wherever the panel lands, rather than being inset from a fixed edge.

  `@loomidev/core` exports `supportsPopover(el)` alongside `positionFloatingPanel()`, and
  `<loomi-split-button>` drops its private copy of the flip-and-shift maths for the shared
  helper so the two can't drift. Its panel now also publishes `--loomi-anchor-width`
  (previously `--loomi-split-anchor-width`) and rises rather than drops when it flips above.

- fe159c4: First public release of LoomiUI.

  All `@loomidev/*` packages share a single version number and are released together,
  so any set of them installed at the same version is mutually compatible.

  Versions stay in the `0.x` range while the component APIs settle. Until `1.0.0`,
  a minor bump may contain breaking changes; pin an exact version if you need
  stability across upgrades.

- 697386a: Overlays now animate _out_ as well as in. They already faded and rose into view, then
  vanished instantly — an entrance with no exit reads as no animation at all.

  `@loomidev/core` gains the reverse keyframes (`loomi-fade-out`, `loomi-drop-out`,
  `loomi-rise-out`) alongside the existing entrances, and `onExitAnimationEnd(el, done)`,
  which keeps an element rendered — and, for a popover, still in the top layer — until its
  exit has played. It is backed by a timer, so `done` always fires even if the element ends
  up with no animation, and it returns a cancel function so an overlay reopened mid-close
  drops the pending exit instead of hiding itself a moment later.

  `<loomi-dropmenu>` (panel and submenus), `<loomi-modal>` (backdrop and dialog),
  `<loomi-split-button>` and `<loomi-context-menu>`'s submenus all use it. Panels play the
  reverse of whichever entrance they used, so one that flipped above its trigger sinks back
  down rather than rising away from it, and a closing panel stops taking pointer events so a
  click can't land on something that is leaving.

  Everything observable is still released synchronously when the close is requested — `open`
  / `isOpen`, the `close` event, focus restoration, the scroll lock, and every listener — so
  only the visuals wait. Two consequences worth knowing when asserting on the DOM straight
  after a close: the panel keeps its `open` class (plus a new `closing` class) until the
  animation ends, and `<loomi-modal>` returns to its original DOM position when the exit
  finishes rather than immediately, since moving a node cancels the animation running on it.
  Setting `modal.open = false` directly still closes instantly; `hide()` is what animates.

- 263ce12: Fixed `<loomi-select>` discarding an empty `selected-value`. A filter whose unfiltered
  choice carries `value=""` — "All categories", "Any status" — was read as "nothing
  selected", so the trigger fell back to its placeholder instead of showing the option the
  caller had chosen. An empty value now counts when the options actually offer one, and
  the selection is re-resolved when `data` arrives after `selected-value`, which is the
  usual order in a framework binding.

  Gave `<loomi-button>` `delegatesFocus`. The host was not focusable, so `el.focus()` on it
  did nothing at all — a silent no-op that only surfaces in keyboard testing, and the
  reason a component needing to hand focus back to a button trigger had to reach through
  the shadow root for it. `<loomi-split-button>` already did this; the two now agree.

  Fixed `<loomi-button can-submit>` never submitting anything. It set `type="submit"` on
  its rendered `<button>` — but that button is inside the component's shadow root, and form
  association does not cross a shadow boundary, so a consumer's `<form>` in the light DOM
  never heard about it. Clicking did nothing at all: no error, no submit, just a form that
  would not send. It now walks out through its shadow hosts to find the owning form and
  calls `requestSubmit()`, so the form's validation and its `submit` listeners still run.

  Added `positionFloatingPanel()` to `@loomidev/core`, extracted from
  `<loomi-split-button>`. It places a panel beside its anchor in viewport coordinates,
  flipping and shifting to stay on screen, so components that take their panel out of flow
  share one implementation rather than each growing their own.

- 697386a: Submenus in `<loomi-dropmenu>` and `<loomi-context-menu>` are now floating panels in their
  own right, on the same terms as the menus that hold them. Previously each was
  `position: absolute` inside its parent item, pinned to that row's right edge, which left
  two gaps: a submenu opened near the right edge of the screen ran off it, never flipping to
  the other side of its row or shifting up when it was taller than the room below; and a
  menu with `scrollable` set clipped its own submenus, because that turns on `overflow`
  inside the menu body.

  Each submenu is now promoted to the top layer with the popover API and placed by core's
  new `positionFloatingSubmenu()`, which flips and shifts to keep it on screen. A nested
  submenu inherits whichever side its parent settled on, so a chain that had to flip keeps
  going the same way instead of doubling back over its own parent. The resolved side is
  published as `data-side="left" | "right"`, and the panel is exposed as the `submenu` part.

  Opening moved from a `:host(:hover)`/`:host(:focus-within)` CSS rule to JS, since the panel
  has to be measured and placed once visible. Hover and keyboard focus still open a submenu,
  and closing now waits a moment after the pointer leaves both the row and the panel — the
  gap between them no longer snaps the submenu shut mid-crossing. Closing a menu explicitly
  closes any submenu it has open, which a top-layer panel needs.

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

### Patch Changes

- Updated dependencies [fe159c4]
- Updated dependencies [49b905b]
- Updated dependencies [5644747]
- Updated dependencies [e1e36b7]
  - @loomidev/theme@0.2.0
