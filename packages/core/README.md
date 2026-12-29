# @loomidev/core

Shared runtime assets for loomi components - the shared runtime for Loomi components package. Every component imports its theme styles and helpers from here, so the shared
plumbing lives in exactly one place.

```bash
npm install @loomidev/core lit
```

## Accessibility

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Dark mode

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Sizing

Every component's `size` attribute (and the other `*-size` attributes: `blur-size`,
`image-size`, `icon-size`, `avatar-size`) takes a name from one ordered scale:

| `tiny` | `small` | `regular` | `medium` | `big` | `huge` | `omg` |
| ------ | ------- | --------- | -------- | ----- | ------ | ----- |
| 1      | 2       | 3         | 4        | 5     | 6      | 7     |

The rules:

- **A name always means the same position.** `medium` is always larger than `regular`,
  and `big` always larger than `medium`, in every component.
- **`regular` is always the default.** Leave `size` off and you get `regular`.
- **A component may support only part of the scale**, but never a name outside it. An
  unsupported name renders as `regular`.
- **Equal names give equal heights across form controls.** `<loomi-button>`,
  `<loomi-input>`, `<loomi-select>`, `<loomi-datepicker>` and every other field share the
  control heights below (scaled by `--loomi-density`), so a `regular` button lines up with
  a `regular` input.

| Control size | `tiny` | `small`   | `regular` | `medium`  | `big`  |
| ------------ | ------ | --------- | --------- | --------- | ------ |
| Height       | `2rem` | `2.25rem` | `2.5rem`  | `2.75rem` | `3rem` |

On a touch device (`pointer: coarse`), field text never renders below 16px, because iOS
Safari zooms the page when a smaller control takes focus. This covers every sized field,
the select, countries, timezone and emoji search boxes, textarea, otp, creditcard,
filter-builder, command-palette, the chat composer, the text-editor surface and the
data-grid's inputs. Larger sizes keep their own value. Set `--loomi-control-touch-font-size` on `:root` (or any ancestor) to move the
floor:

```css
:root {
  --loomi-control-touch-font-size: 17px;
}
```

What each component supports:

| Component                                                                                                                                       | Attribute     | Supported sizes                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | -------------------------------------------------------- |
| button, button-group, split-button, input, select, datepicker, autocomplete, countries, number, password, tag-input, timepicker, timezonepicker | `size`        | `tiny` `small` `regular` `medium` `big`                  |
| avatar, avatars                                                                                                                                 | `size`        | `tiny` `small` `regular` `medium` `big` `huge` `omg`     |
| profile-menu                                                                                                                                    | `avatar-size` | `tiny` `small` `regular` `medium` `big` `huge` `omg`     |
| modal                                                                                                                                           | `size`        | `tiny` `small` `regular` `big` `huge` `omg`              |
| modal                                                                                                                                           | `blur-size`   | `none` `small` `regular` `big` `huge` `omg`              |
| progress-circle                                                                                                                                 | `size`        | `tiny` `small` `regular` `big` `huge`, or a pixel number |
| progress-arc                                                                                                                                    | `size`        | `small` `regular` `big` `huge`, or a pixel number        |
| empty-state                                                                                                                                     | `image-size`  | `small` `regular` `big` `huge` `omg`                     |
| spinner                                                                                                                                         | `size`        | `regular` `medium` `big` `huge` `omg`                    |
| colorpicker, emoji-picker                                                                                                                       | `size`        | `small` `regular` `medium` `big`                         |
| side-nav                                                                                                                                        | `icon-size`   | `small` `regular` `medium` `big`                         |
| fab                                                                                                                                             | `size`        | `small` `regular` `medium`                               |
| drawer                                                                                                                                          | `size`        | `small` `regular` `big`                                  |
| rating                                                                                                                                          | `size`        | `regular` `medium` `big`                                 |
| card, progress-step, progress-steps                                                                                                             | `size`        | `small` `regular`                                        |
| bell, otp                                                                                                                                       | `size`        | `regular` `big`                                          |

Each component also declares its list at runtime as a static `supportedSizes` map, keyed
by property name — `customElements.get("loomi-modal").supportedSizes` is
`{ size: [...], blurSize: [...] }`.

In TypeScript every size property is typed `LoomiSize`, exported from `@loomidev/core`
along with the scale itself:

```ts
import { LOOMI_SIZES, isLoomiSize, type LoomiSize } from "@loomidev/core";

const size: LoomiSize = "medium";
LOOMI_SIZES.indexOf("medium") > LOOMI_SIZES.indexOf("regular"); // true, everywhere
```

A few size-named attributes are measurements, not scale names, and take a CSS length or
number instead: `<loomi-icon size>`, `<loomi-qrcode size>`, `<loomi-statistic icon-size>`,
`<loomi-scroller edge-size>`, `<loomi-photo-gallery thumb-size>` and the
`<loomi-resizable-panel>` `*-size` attributes.

## Value and events contract

Every Loomi form control behaves like the native `<input>`, `<select>` or `<textarea>` it
replaces, so any framework's two-way binding (Vue `v-model`, Svelte `bind:`, Alpine
`x-model`, or your own listeners) works on the tag itself, with no wrapper component and no
framework-specific code in the library.

1. **A settable `value`** (`checked` for checkbox-like controls). Setting it from
   JavaScript updates what the control shows and what it submits with its `<form>`
   (through `ElementInternals`), and fires **no events**, just as setting `input.value`
   doesn't. The form value is current straight away: `new FormData(form)` or a submit on
   the next line sends it, with no need to wait for a render. Like a native input, anything you assign is coerced to a string:
   `el.value = 7` reads back as `"7"`, and `null` or `undefined` as `""`. Controls do this
   with `toControlValue()` in their `value` setter.
2. **`input` and `change` events**, both `bubbles: true, composed: true`. `input` fires
   once per user edit, and `value`/`checked` already holds the new state when it arrives,
   and so does the control's entry in its form: `new FormData(form)` or
   `form.requestSubmit()` inside the listener sees the new value. `LoomiElement` makes
   this hold for every control by flushing a pending render before a form-associated
   element fires `input` or `change`.
   `change` fires when the user commits: on each pick for choice controls, and when focus
   leaves a text field whose content changed. Programmatic sets fire neither. A control's
   own inner fields never leak a second `input` onto the host.
3. **A read-only `formValue`**: exactly what the control sends with its form right now,
   read the same way on every control. It is a string for one value, an array when the
   control sends several entries (a `multiple` select, `<loomi-tags>`), and `null` when it
   sends nothing (an unchecked toggle, an empty multi-select). Use it to show or hide
   other fields from what has been chosen:

   ```js
   form.addEventListener("change", () => {
     const pets = form.querySelector("loomi-toggle[name=pets]").formValue;
     form.querySelector("#pet-rules").hidden = pets === null;
   });
   ```

   A field that is hidden still submits and still validates; give it `disabled` as well to
   leave it out.

4. **A read-only `type`** on checkbox-like controls: `"checkbox"` on `<loomi-checkbox>`
   and `<loomi-toggle>`, `"radio"` on `<loomi-radio>`. Bindings that branch on `type` use
   it to pick `checked` over `value`. Writes to it are ignored rather than thrown on.

| Control                              | Property  | Value format                                                                                                  | `change` fires                              |
| ------------------------------------ | --------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `<loomi-input>`, `<loomi-password>`  | `value`   | The text                                                                                                      | On leaving the field after an edit          |
| `<loomi-textarea>`                   | `value`   | The text                                                                                                      | On leaving the field after an edit          |
| `<loomi-text-editor>`                | `value`   | HTML                                                                                                          | On leaving the editor after an edit         |
| `<loomi-number>`                     | `value`   | Number as a string; commits clamp to `min`/`max`                                                              | On leaving after an edit, or a step button  |
| `<loomi-otp>`                        | `value`   | The joined code; setting it drops characters `type` rejects                                                   | When focus leaves the boxes after an edit   |
| `<loomi-autocomplete>`               | `value`   | The chosen item's value, or the typed text                                                                    | On a pick, a clear, or leaving after typing |
| `<loomi-tag-input>`                  | `value`   | Tags, comma-joined (also `tags: string[]`)                                                                    | When a tag is added or removed              |
| `<loomi-select>`                     | `value`   | Selected value; comma-joined when `multiple` (also `values: string[]`)                                        | On each pick                                |
| `<loomi-checkcards>`                 | `value`   | Selected card values, comma-joined (also `values: string[]`)                                                  | On each card click                          |
| `<loomi-tags>`                       | `value`   | Selected tag values, comma-joined (also `values: string[]`); one value with `single`                          | On each tag picked                          |
| `<loomi-datepicker>`                 | `value`   | ISO `yyyy-mm-dd` whatever `format` shows (`displayValue` has the shown text); range as `start - end`          | On each day picked                          |
| `<loomi-timepicker>`                 | `value`   | `h:mmAM`/`h:mmPM`, or `hh:mm` with `hour-format="24"`; setting accepts either                                 | When a pick completes a new time            |
| `<loomi-slider>`                     | `value`   | Number as a string, range as `start - end`                                                                    | On releasing a handle, or a keyboard step   |
| `<loomi-filepicker>`                 | `value`   | `C:\fakepath\<name>` of the first file, plus `files` (`FileList`) and `type` (`"file"`); only `""` can be set | When files are added or removed             |
| `<loomi-checkbox>`, `<loomi-toggle>` | `checked` | Submits `value` (default `"on"`) when checked                                                                 | On each toggle                              |
| `<loomi-radio>`                      | `checked` | Submits `value` when checked; checking one unchecks the rest of its `name` group                              | When it becomes checked                     |

Plain JavaScript works exactly as it would with native controls:

```js
const select = document.querySelector("loomi-select");
select.value = "gh"; // shows Ghana, submits "gh", fires nothing
select.addEventListener("input", () => console.log(select.value)); // after each pick
```

In Vue, `v-model` on a custom element binds `value` and listens for `input` by default. For
checkbox-like controls Vue decides at compile time, from a literal `type` attribute in the
template, so write it out:

```vue
<loomi-select v-model="country" :data="countries"></loomi-select>
<loomi-checkbox type="checkbox" v-model="agreed" label="I agree"></loomi-checkbox>
<loomi-radio type="radio" v-model="plan" name="plan" value="pro" label="Pro"></loomi-radio>
```

Alpine's `x-model` reads the element's `type` at runtime, so
`<loomi-toggle x-model="enabled">` binds `checked` with no extra attribute.

Custom events such as `loomi-select` or `loomi-verify` still fire alongside, carrying
richer details. Reach for them when you need more than the value.

### Forms: disabling, restoring and errors

Every form control also behaves like a native field in these ways, through `LoomiElement`:

- **`<fieldset disabled>`** disables the controls inside it (and leaves them out of the
  submission). Controls read `isDisabled`, which is their own `disabled` or a disabled
  fieldset, instead of `disabled`, and style `:host(:is([disabled], :disabled))`.
- **Back/forward and autofill restore** puts the saved value back through
  `formStateRestoreCallback`. Checkbox-like controls restore `checked`.
- **Several values** submit one entry per value, like `<select multiple>`. Use
  `multiValueFormValue(name, values, multiple)` when building a control that holds a list.
- **`formValue` and script sets** come from two helpers. `attachFormInternals(this)` in
  place of `this.attachInternals()` records each value passed to `setFormValue`, which
  `readFormValue(this.internals)` returns for the `formValue` getter. Calling
  `submitValueOnSet(LoomiMyControl, ["value"])` once after the class makes a script set of
  those properties update the form value at once.
- **`error`**, an error supplied from outside, is on every control. New controls get it
  from `LoomiFieldErrorController`:

  ```ts
  @property() error = "";
  protected readonly errorController = new LoomiFieldErrorController(this, () => this.internals);
  ```

  It renders the message as `part="error"`, sets `aria-invalid`/`aria-describedby` on the
  control's focusable element, sets a `customError` validity, adds the `error` custom state
  (`:host(:state(error))`), and clears when the control fires `input` or `change`.

### Floating labels on any background

A label that floats onto a field's top border sits in a gap cut out of the border, so it
has no background of its own and looks right on any surface: a card, a tinted panel,
dark mode or an image. `fieldStyles` draws the border of `.loomi-field` and
`.loomi-trigger` on a `::before` layer that can take that gap, and
`LoomiNotchController` measures the label and sets the gap's position and width:

```ts
protected readonly notch = new LoomiNotchController(this);
```

The gap follows the label's text and closes when the label moves back inside the field.

## Links and client-side routing

Every component that renders or follows a link (`<loomi-card url>`, `<loomi-side-nav-item href>`,
`<loomi-tab url>`, `<loomi-button href>`, breadcrumb, pagination, statistic, data-grid
`rowHref`, the command palette, …) fires `loomi-navigate` before following a same-origin link.
The event bubbles, is composed and is cancelable, with `detail: { href, originalEvent }`.
A router takes over with one listener, in any framework:

```js
document.addEventListener("loomi-navigate", (event) => {
  event.preventDefault();
  router.push(event.detail.href);
});
```

Cmd/Ctrl/Shift/Alt and middle clicks, `target="_blank"`, `download` links and links to other
origins or schemes (`mailto:`, `tel:`) are left to the browser and fire nothing. Components that
navigate from script use `loomiNavigate(host, href)` from `@loomidev/core`, which does the same.

## Exports

| Export                                                                     | Description                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `themeStyles`                                                              | The shared `:host` design tokens (re-exported from `@loomidev/theme`).                                                                                                                                                                                                                                                                                                                                    |
| `loomiStyles(...styles)`                                                   | Prepends `themeStyles`, `motionStyles`, `elevationStyles`, and `focusStyles` to a component's own styles. Use in `static styles`.                                                                                                                                                                                                                                                                         |
| `motionStyles`                                                             | Shared entrance-animation `@keyframes` + motion tokens (see below). Already included by `loomiStyles()`.                                                                                                                                                                                                                                                                                                  |
| `elevationStyles`                                                          | Shared `--loomi-shadow-elevated` drop-shadow token (see below). Already included by `loomiStyles()`.                                                                                                                                                                                                                                                                                                      |
| `focusStyles`                                                              | Shared `--loomi-focus-ring-color` token (see below). Already included by `loomiStyles()`.                                                                                                                                                                                                                                                                                                                 |
| `accentVars(color)`                                                        | Returns the per-instance accent custom properties for a color (see below).                                                                                                                                                                                                                                                                                                                                |
| `implicitlySubmit(event, internals, { disabled })`                         | Enter-to-submit for a form-associated single-line control, following the HTML spec's implicit submission. Call it from the inner input's `keydown`; returns `true` when it acted. Set `static blocksImplicitSubmission = true` on the control class so it counts as a text field. `defaultButtonOf(form)` and `isImplicitSubmitKey(event)` are exported too.                                              |
| `cssColor(color, shade)`                                                   | A single themed color value with private-default fallback, for inline use.                                                                                                                                                                                                                                                                                                                                |
| `onClickOutside(el, handler)`                                              | Calls `handler` on a click **or right-click** outside `el` (crosses shadow boundaries). Returns a cleanup fn.                                                                                                                                                                                                                                                                                             |
| `randomSuffix()`                                                           | A short random id, e.g. for de-duplicating notification keys across component instances.                                                                                                                                                                                                                                                                                                                  |
| `toControlValue(value)`                                                    | Coerces anything assigned to a control's `value` to a string, as a native input does: `null`/`undefined` become `""`, everything else goes through `String()`.                                                                                                                                                                                                                                            |
| `nextMenuFocusIndex(event, currentIndex, itemCount)`                       | Resolves an Arrow/Home/End keydown into the next index to focus in a top-level menu (the shared shape behind `@loomidev/dropmenu` and `@loomidev/context-menu`), or `undefined` for any other key. Doesn't touch the DOM - the caller's own `focusItemAt()`-style method wraps the index and moves focus.                                                                                                 |
| `deepActiveElement()`                                                      | Walks into nested shadow roots to find the actually-focused element.                                                                                                                                                                                                                                                                                                                                      |
| `trapTabFocus(event, focusable)`                                           | Keeps Tab/Shift+Tab cycling within `focusable` - call once `event.key === "Tab"` is confirmed. Used by `@loomidev/modal` and `@loomidev/lightbox`.                                                                                                                                                                                                                                                        |
| `collectTabbable(root)`                                                    | The Tab-reachable elements under `root`'s children, in order, including the inner inputs and buttons inside custom elements' shadow roots and slots. Pass the result to `trapTabFocus`. Used by `@loomidev/modal` and `@loomidev/drawer`.                                                                                                                                                                 |
| `FOCUSABLE_SELECTOR`                                                       | The CSS selector `trapTabFocus` and its callers use to find focusable elements.                                                                                                                                                                                                                                                                                                                           |
| `OverlayReparent`                                                          | Moves an overlay element to `document.body` while open and back on close (`moveToBody()` / `restore()`), guarding against the reparent itself firing `disconnectedCallback`/`connectedCallback` (`isMovingInDom`).                                                                                                                                                                                        |
| `onExitAnimationEnd(el, done)`                                             | Calls `done` once `el` has finished playing its exit animation (backed by a timer, so it always fires). Returns a cancel fn for a reopen mid-close. Pair with the `-out` keyframes to close an overlay with motion instead of snapping it away.                                                                                                                                                           |
| `positionFloatingPanel(anchor, panel, placement?, { alignTo? })`           | Places a `position: fixed` panel beside its anchor in viewport coordinates, flipping above and swapping alignment to stay on screen. Returns the side it settled on (`"top"` \| `"bottom"`). `alignTo: { left, right }` overrides the horizontal edges it aligns to (dropmenu's `arrowAnchor`). Used by `@loomidev/dropmenu` and `@loomidev/split-button`; publishes `--loomi-anchor-width` on the panel. |
| `positionFloatingSubmenu(anchor, panel, options?)`                         | The sibling of the above for submenus: places a panel beside its anchor row, flipping to the row's left when there's no room on the right and sliding up when it's taller than the room below. Returns the side it settled on (`"left"` \| `"right"`); pass that back as `options.prefer` for a nested submenu so a flipped chain keeps going the same way.                                               |
| `supportsPopover(el)`                                                      | Whether `el` can be promoted to the top layer with `showPopover()` - pair it with `positionFloatingPanel` so a panel escapes ancestor `overflow`, and fall back to plain `position: fixed` when it isn't supported.                                                                                                                                                                                       |
| `setLoomiLocale(locale)` / `getLoomiLocale()`                              | Set or read the shared locale used by translated component defaults. `setLoomiLocale` returns a promise: built-in locales other than `en` are fetched on demand first.                                                                                                                                                                                                                                    |
| `defineLoomiTranslations(locale, messages)`                                | Add or override translations for built-in component text.                                                                                                                                                                                                                                                                                                                                                 |
| `loadLoomiLocale(locale)` / `onLoomiTranslationsChange(listener)`          | Preload a built-in locale without switching to it; subscribe to locale switches and loads (`LoomiElement` re-renders on them).                                                                                                                                                                                                                                                                            |
| `loomiT(path, params, locale)`                                             | Translate a shared message by key, with English fallback.                                                                                                                                                                                                                                                                                                                                                 |
| `LOOMI_SIZES`, `LoomiSize`, `isLoomiSize`, `LOOMI_DEFAULT_SIZE`            | The canonical size scale and its type (see [Sizing](#sizing)).                                                                                                                                                                                                                                                                                                                                            |
| `LOOMI_CONTROL_SIZES`                                                      | The part of the scale every form control supports (`tiny` through `big`).                                                                                                                                                                                                                                                                                                                                 |
| `resolveLoomiSize(value, supported)`                                       | Narrows a `size` value to a component's supported names, falling back to `regular`.                                                                                                                                                                                                                                                                                                                       |
| `LoomiSizeSupport`                                                         | The shape of a component's static `supportedSizes` map.                                                                                                                                                                                                                                                                                                                                                   |
| `LOOMI_COLORS`, `LOOMI_SHADES`, `isLoomiColor`, `LoomiColor`, `LoomiShade` | Palette (re-exported from `@loomidev/theme`).                                                                                                                                                                                                                                                                                                                                                             |

```ts
import { LitElement } from "lit";
import { loomiStyles, accentVars } from "@loomidev/core";
import { componentStyles } from "./generated/styles.css.js";

class Foo extends LitElement {
  static styles = loomiStyles(componentStyles);
  render() {
    return html`<span style=${accentVars("red")} class="thing">…</span>`;
  }
}
```

## Motion

**Don't hand-roll a new fade/pop/slide `@keyframes` block in a component package.**
`loomiStyles()` already prepends a shared set from `motionStyles` (`src/motion.ts`), so
every component that uses `loomiStyles(componentStyles)` can reference these by name for
free, with `prefers-reduced-motion` handled centrally:

| keyframe         | motion                                             |
| ---------------- | -------------------------------------------------- |
| `loomi-fade-in`  | opacity only                                       |
| `loomi-pop-in`   | fade + scale up from 0.98                          |
| `loomi-rise-in`  | fade + rise 8px + scale up from 0.98               |
| `loomi-drop-in`  | fade + drop down 4px (opens downward, e.g. a menu) |
| `loomi-slide-in` | fade + slide in 12px from the trailing edge        |
| `loomi-spin`     | continuous 360° rotation, for loading spinners     |

```css
.loomi-dialog {
  animation: loomi-rise-in var(--loomi-motion-duration) var(--loomi-motion-ease);
}
.loomi-spinner {
  animation: loomi-spin var(--loomi-spin-duration) linear infinite;
}
```

`--loomi-motion-duration` (default `0.16s`) and `--loomi-motion-ease` (default `ease`) are
the shared entrance-animation timing tokens; `--loomi-spin-duration` (default `0.7s`, slows
to `1.6s` under `prefers-reduced-motion` rather than stopping, since a spinner going still
would hide that work is in progress) times the spin keyframe. Override any of these
per-component only if that component genuinely needs different timing (see
`@loomidev/floating-panel`'s `--loomi-floating-panel-duration`, which falls back to
`var(--loomi-motion-duration)` rather than a hardcoded value).

Only add a new keyframe to `motion.ts` if it's a genuinely new motion primitive reused
across components. A component that layers its own positioning transform - e.g. a
centered overlay combining `translate(-50%, -50%)` with a scale-in - should keep that
composite keyframe local instead of forcing the shared list to carry a variable transform
base; `@loomidev/floating-panel`'s `.is-centered` variant is the example to follow.

## Elevation

**Don't retype the floating dialog/panel drop-shadow rgba stack.** `loomiStyles()`
prepends `--loomi-shadow-elevated` from `elevationStyles` (`src/elevation.ts`), so any
component whose host or panel sits above the page - a modal, drawer, or floating
panel - can reference it directly instead of copy-pasting the same shadow:

```css
.loomi-dialog {
  box-shadow: var(--loomi-shadow-elevated);
}
```

This is for the one "floating surface" elevation tier shared by `@loomidev/modal`,
`@loomidev/drawer`, and `@loomidev/floating-panel`. Smaller surfaces like dropmenu,
popover, and notification use a lighter shadow that isn't (yet) shared - don't force
them onto this token just for the sake of reuse; introduce a second tier only if a
third component needs that exact lighter shadow too.

## Focus ring

**Don't hardcode a `--loomi-primary-<shade>` for a `:focus-visible` outline.** The public
theme slots are deliberately left undeclared (see `@loomidev/theme`'s tokens) so a
`:root` override can inherit straight through the shadow boundary - which means a bare
`var(--loomi-primary-400)` with no fallback silently resolves to nothing, and the
outline renders as `none` for any consumer who hasn't happened to set that exact shade
at `:root`. `loomiStyles()` prepends `--loomi-focus-ring-color` from `focusStyles`
(`src/focus.ts`), which is never unfallback'd:

```css
.loomi-thing:focus-visible {
  outline: 2px solid var(--loomi-focus-ring-color);
  outline-offset: 2px; /* pick whatever offset fits this component's layout */
}
```

This is the _default_ ring color, for components with no per-instance theming. A
component that calls `accentVars()` (creditcard, slider, ...) should reference
`--_loomi-accent` directly instead - **don't** route it through
`--loomi-focus-ring-color`. Nested `var()` references inside an inherited custom
property resolve at the element where the _outer_ property was declared, not at the
element that finally consumes it, so a `:host`-level token can't "automatically" pick
up an accent color set on a descendant wrapper (which is how `accentVars()` is
typically applied). Only width and offset are left to each component regardless of
which color source it uses, since those are genuinely layout-driven (a small round
slider thumb needs more breathing room than a rectangular card).

## Internationalization

Loomi keeps built-in component copy in `@loomidev/core`: placeholders, validation
messages, aria labels, pagination strings, datepicker month/week names, and similar
defaults. User-provided text still wins, so attributes like `label`,
`placeholder-line1`, `ok-button-label`, and `no-data-message` remain the right way to
customize one component.

Set the shared locale before rendering components:

```js
import { setLoomiLocale } from "@loomidev/core";
import "@loomidev/datepicker";
import "@loomidev/filepicker";

await setLoomiLocale("fr");
```

Only English ships with `@loomidev/core`. Every other built-in locale is a separate
chunk: `setLoomiLocale("fr")` imports it (and its base language, e.g. `fr` for `fr-CA`)
once, then switches, and connected components re-render in the new language. If several
calls overlap, the last one wins. An unknown locale falls back to English without a
request. `builtinTranslations` maps each built-in locale code to its loader, if you want
to list them.

Or override a single component:

```html
<loomi-datepicker locale="de"></loomi-datepicker>
<loomi-filepicker locale="pt_BR"></loomi-filepicker>
```

A component whose `locale` names a built-in locale that hasn't loaded yet renders in
English, fetches it, and re-renders. Preload it to translate on the first paint:

```js
import { loadLoomiLocale } from "@loomidev/core";

await loadLoomiLocale("de");
```

Built-in locales: `en`, `ar`, `de`, `es`, `fr`, `it`, `ml`, `pt_BR`, `tr`, and
`zh_CN`. Datepicker month and weekday names are formatted with the component/global
locale.

Each built-in locale lives in its own file under
[`src/locales/`](./src/locales/) (e.g. `src/locales/fr.ts`), so contributing a
translation doesn't mean editing one giant file. To add a built-in language,
copy `en.ts` to `<locale>.ts`, translate the strings, and add a loader for it to
`builtinTranslations` in `src/locales/index.ts`.

To customize copy or add another language without touching this package at all,
register only the keys you want to change at runtime with `defineLoomiTranslations`.
Registrations made before a built-in locale loads stay on top of its copy. Datepicker custom locales
may also provide `monthsShort`, `monthsLong`, and `weekdaysShort` arrays.

```js
import { defineLoomiTranslations, setLoomiLocale } from "@loomidev/core";

defineLoomiTranslations("ak", {
  datepicker: {
    placeholder: "Paw da a wobɛpaw",
    monthsShort: ["S-Ɔ", "K-Ɔ", "E-Ɔ", "E-O", "E-K", "O-A", "A-K", "D-Ɔ", "F-Ɛ", "Ɔ-A", "O-O", "M-Ɔ"],
    weekdaysShort: ["Kwe", "Dwo", "Ben", "Wuk", "Yaw", "Fia", "Mem"],
  },
  filepicker: {
    placeholderLine1: "Paw fael anaa twe bra ha",
    placeholderLine2: "%s kosi %s",
  },
});

setLoomiLocale("ak");
```

Regional locales resolve through an exact-to-general fallback chain. For example,
`fr-CA` first uses messages registered for `fr-CA`, then fills missing keys from `fr`,
then from English. Registering a regional locale never changes its base locale.

## `--loomi-*` (public theme) vs `--_loomi-accent` (private, per-instance)

These are two different layers - this is the answer to "why `--loomi-accent` when
`--loomi-primary` already themes everything?"

- **`--loomi-<color>-<shade>`** are the **public theme tokens**. Setting one (e.g.
  `:root { --loomi-primary-600: #16a34a }`) re-skins **every** component that uses that
  color. This is your global theming knob.
- **`--_loomi-accent*`** are **private, per-instance** variables (note the leading `_`).
  A `<loomi-checkbox color="error">` and a `<loomi-checkbox color="success">` on the same page
  need _different_ active colors, so each instance sets its own `--_loomi-accent` from its
  `color` attribute, and the component's CSS paints with `var(--_loomi-accent)`.

Crucially, `accentVars(color)` resolves each accent slot **through the public token with
the private default as fallback**:

```css
--_loomi-accent: var(--loomi-red-600, var(--_loomi-red-600-default));
```

So a per-instance accent still honors a global `--loomi-red-600` override. The default
`color` is `primary`, so an un-colored control follows `--loomi-primary-*` automatically.

`accentVars(color)` defines: `--_loomi-accent` (600), `--_loomi-accent-strong` (700),
`--_loomi-accent-soft` (100), `--_loomi-accent-softer` (50), `--_loomi-accent-ring` (200),
`--_loomi-accent-fg` (700), `--_loomi-accent-border` (200).

<!-- bundle-size:start -->

## Bundle size

About **20.5 KB** minified and gzipped if you import every export, excluding `lit`. It is tree-shakeable (`"sideEffects": false`), so a component bundles only the parts it uses. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/theme`
