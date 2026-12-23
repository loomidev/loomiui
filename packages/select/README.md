# @loomidev/select

`<loomi-select>` - a themeable custom select. Supports a `data` array (or JSON string),
manual `<option>` children, search, multiple selection, images and a floating label.
**Form-associated**: submits the selected value under `name`; a `multiple` select submits
each selected value as its own entry, like a native `<select multiple>`.

```bash
npm install @loomidev/select lit
```

```js
import "@loomidev/select";
```

## Basic Usage (Data-Driven)

Pass an array via the `.data` property, or a JSON string via the `data` attribute. Keys
default to `label` / `value`.

```html
<loomi-select
  name="country"
  label="Country"
  data='[{"label":"France","value":"fr"},{"label":"Japan","value":"jp"},{"label":"Brazil","value":"br"}]'
></loomi-select>
```

```js
document.querySelector("loomi-select").data = [
  { label: "France", value: "fr" },
  { label: "Japan", value: "jp" },
];
```

### Custom Key Names

It's not always practical to rewrite your data to use `label`/`value` keys. Remap them
with `label-key` / `value-key`.

```html
<loomi-select
  label-key="country"
  value-key="code"
  data='[{"country":"France","code":"fr"},{"country":"Japan","code":"jp"}]'
></loomi-select>
```

### Placeholder vs Label

`placeholder` shows hint text that disappears once something is selected. `label` is
always visible (floats above the trigger once a value is chosen). When both are set,
`label` takes precedence.

```html
<loomi-select placeholder="What is your nationality" data="..."></loomi-select>
<loomi-select label="Where are you from?" required data="..."></loomi-select>
```

### Selecting a Value by Default

```html
<loomi-select selected-value="gh" placeholder="What is your nationality" data="..."></loomi-select>
```

`selected-value` isn't just a one-time initial value - setting it again later (as an
attribute or the `.selectedValue` property) re-syncs the visible selection, which is
useful for swapping which record a select reflects (e.g. re-pointing one "assignee"
select at a different task) without re-creating the element.

```js
document.querySelector("loomi-select").selectedValue = "ng"; // updates immediately
```

### Disabled & Readonly

```html
<loomi-select disabled placeholder="What is your nationality" data="..."></loomi-select>
<loomi-select readonly placeholder="What is your nationality" data="..."></loomi-select>
```

## With Images

Set `image-key` to the key in your data that holds an image URL, to render a small image
beside each option - handy for "assign to" pickers.

```html
<loomi-select
  placeholder="Assign task to"
  label-key="name"
  value-key="id"
  image-key="picture"
  data='[{"id":1,"name":"Ada","picture":"/avatars/ada.jpg"}]'
></loomi-select>
```

## Searchable Select

```html
<loomi-select searchable label-key="country" value-key="code" data="..."></loomi-select>
```

## Empty Select

When there's no data yet (e.g. waiting on an API response), the select shows
`empty-placeholder`. If `searchable` is also set, the search box automatically hides
since there's nothing to search.

```html
<loomi-select searchable empty-placeholder="No countries available" data="[]"></loomi-select>
```

## Select Multiple Items

Set `multiple` to allow more than one selection. Unlike the single select, a multiple
select stays open after each pick - click outside it to close.

```html
<loomi-select
  multiple
  searchable
  max-selectable="3"
  label="Select a country"
  label-key="country"
  value-key="code"
  data="..."
></loomi-select>
```

Trying to select past `max-selectable` blocks the extra selection.

The field keeps the same width however many items are selected. When the names don't fit,
they are cut off with an ellipsis and a count of the selected items appears after them.

A multiple select submits one form entry per selected value, exactly like a native
`<select multiple>`. For PHP and Laravel, end the name with `[]` so the server reads an
array:

```html
<loomi-select name="countries[]" multiple data="..."></loomi-select>
<!-- submits countries[]=gh&countries[]=ng -->
```

`value` still reads comma-joined (`"gh,ng"`), and `values` gives the array.

### Pre-Selecting Multiple Values

Use a comma-separated list for `selected-value`.

```html
<loomi-select multiple selected-value="gh,ng,ke" label-key="country" value-key="code" data="..."></loomi-select>
```

## Manual Options

When your data isn't coming from an array, use plain `<option>` children instead.

```html
<loomi-select name="gender" placeholder="Select gender">
  <option value="male">Male</option>
  <option value="female">Female</option>
  <option value="other">Prefer not to say</option>
</loomi-select>
```

## Dividers & Options That Can't Be Chosen

Separate groups of options with a line: a row with `divider: true` in `data`, or an `<hr>`
among manual options. Add `disabled: true` to a row, or `disabled` to an `<option>`, to show
it without letting anyone choose it. The keyboard skips both, and dividers are hidden while
searching.

```html
<loomi-select
  name="crop"
  placeholder="Crop"
  data='[
    { "label": "All grains", "value": "grains" },
    { "label": "All vegetables", "value": "vegetables" },
    { "divider": true },
    { "label": "Maize", "value": "maize" },
    { "label": "Rice", "value": "rice", "disabled": true }
  ]'
></loomi-select>

<loomi-select name="size" placeholder="Size">
  <option value="s">Small</option>
  <option value="m">Medium</option>
  <hr />
  <option value="xl" disabled>Extra large (sold out)</option>
</loomi-select>
```

Style the line with `--loomi-select-divider-color` or `::part(divider)`.

## Reacting to Selection

`input` and `change` fire on every user pick, with `value` already updated, so you can
read the selection straight off the element. Setting `value` (or `values`) in code
selects without firing either event, exactly like a native `<select>`.

```js
const el = document.querySelector("loomi-select");
el.addEventListener("change", () => {
  console.log(el.value); // "gh", or "pop,jazz" when multiple
  console.log(el.values); // ["gh"], or ["pop", "jazz"]
});
el.addEventListener("loomi-select", (e) => {
  console.log(e.detail); // { value, label, values } for the option just picked
});

el.value = "ng"; // select in code: no events
```

## Get the Selected Value on Form Submission

Every `<loomi-select>` participates in `ElementInternals` form association, so its value
submits like a native form control under whatever `name` you gave it - comma-joined for
multiple selects.

```js
new FormData(form).get("country"); // "gh"
new FormData(form).get("tags");     // "pop,jazz" (multiple)
```

## Sizes

```html
<loomi-select size="small" data="..."></loomi-select>
<loomi-select size="regular" data="..."></loomi-select>
<loomi-select size="medium" data="..."></loomi-select>
<loomi-select size="big" data="..."></loomi-select>
```

## Prefixes & Icons

Like [`<loomi-input>`](../input), a select takes a leading affix inside the field: text
(`prefix`) or a built-in [icon](../icons) (`prefix-icon`). The floating label and the
placeholder start after it, so a select lines up with an input next to it. Set
`transparent-prefix="false"` for a solid affix.

```html
<loomi-input label="Email" prefix-icon="envelope"></loomi-input>
<loomi-select label="Team" prefix-icon="user-group" data='[{"label":"Design","value":"design"},{"label":"Engineering","value":"eng"}]'></loomi-select>

<loomi-select prefix="+" transparent-prefix="false" placeholder="Country code" data='[{"label":"233","value":"233"},{"label":"234","value":"234"}]'></loomi-select>
```

Need full control? Use the `prefix` slot.

```html
<loomi-select label="Status"><span slot="prefix">●</span>...</loomi-select>
```

## Empty State CTA

When there are no options, `empty-placeholder` shows the empty message. Add
`empty-action-label` for a small CTA; clicking it emits `loomi-empty-action`, and
`empty-action-url` can navigate directly.

```html
<loomi-select
  label="Project"
  empty-placeholder="No projects yet"
  empty-action-label="Create project"
></loomi-select>
```

## Field appearance

Use `variant="minimal"` for a bottom-border-only field:

```html
<loomi-select variant="minimal" placeholder="Choose a department"></loomi-select>
```

Use `label-position="inside"` to keep a compact label inside the top of the field,
with the selected value displayed beneath it:

```html
<loomi-select label="Department" label-position="inside"></loomi-select>
```

Use `label-position="top"` for a plain label above the field, outside its border, as on
`<loomi-input>`. It names the field for assistive tech, and the `placeholder` shows as usual:

```html
<loomi-select label="Department" label-position="top"></loomi-select>
```

## Accessibility

- The trigger follows the WAI-ARIA [select-only combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/)
  pattern: a `role="combobox"` button with `aria-haspopup="listbox"`, `aria-expanded`,
  and, while open, `aria-controls` plus `aria-activedescendant` tracking the highlighted
  option. Focus stays on the trigger (or moves to the search box when `searchable`, which
  then tracks the highlighted option itself); Arrow keys, Home/End, Enter/Space and
  Escape drive the list.
- The combobox is named by its `label`, and the current value is read as its value
  (e.g. "Crop, combobox, Maize"). The option list (`role="listbox"`) takes the same name.
- A select without a visible `label` takes its name from `aria-label` on the host, which
  is forwarded to the trigger and the listbox. With neither, the placeholder text names it.

```html
<loomi-select aria-label="Workspace" placeholder="Choose a workspace"></loomi-select>
```

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Highlight color

The option under the pointer, or reached with the arrow keys, is filled with the primary
color. Set `--loomi-option-hover-bg` and `--loomi-option-hover-fg` to change only these rows:

```css
loomi-select {
  --loomi-option-hover-bg: #f1f5f9;
  --loomi-option-hover-fg: #0f172a;
}
```

Set them on `:root` to change every select, menu and picker list together.

## Dark mode

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

| Attribute            | Default                | Description                                                                                                                                                                                                                                                         |
| -------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`               | _(blank)_              | Submitted with the form.                                                                                                                                                                                                                                            |
| `placeholder`        | `Select One`           | Trigger text when nothing is selected.                                                                                                                                                                                                                              |
| `label`              | _(blank)_              | Floating label (takes precedence over placeholder).                                                                                                                                                                                                                 |
| `aria-label`         | _(blank)_              | Accessible name for a select with no `label`; forwarded to the trigger and listbox.                                                                                                                                                                                 |
| `label-position`     | `default`              | `default` keeps the floating label; `inside` keeps a compact label inside the top of the field; `top` renders the label above the field, outside its border.                                                                                                        |
| `data`               | `[]`                   | Options array - property (`.data`) or JSON-string attribute.                                                                                                                                                                                                        |
| `label-key`          | `label`                | Row key used as each option's display text.                                                                                                                                                                                                                         |
| `value-key`          | `value`                | Row key used as each option's submitted value.                                                                                                                                                                                                                      |
| `image-key`          | _(blank)_              | Key holding an image URL to show beside each option.                                                                                                                                                                                                                |
| `selected-value`     | _(blank)_              | Default value(s); comma-separated for multiple.                                                                                                                                                                                                                     |
| `searchable`         | `false`                | Show a search box. _(boolean)_                                                                                                                                                                                                                                      |
| `multiple`           | `false`                | Allow multiple selection. _(boolean)_                                                                                                                                                                                                                               |
| `max-selectable`     | `-1`                   | Max items when multiple (`-1` = no limit).                                                                                                                                                                                                                          |
| `disabled`           | `false`                | Disable the select. _(boolean)_                                                                                                                                                                                                                                     |
| `readonly`           | `false`                | Read-only (cannot open). _(boolean)_                                                                                                                                                                                                                                |
| `required`           | `false`                | Marks the field required. _(boolean)_                                                                                                                                                                                                                               |
| `error`              | _(blank)_              | An error supplied from outside (a server-side rejection, a failed async check). Shows the field invalid with this message below it immediately, wires `aria-invalid`/`aria-describedby`, sets a `customError` validity, and clears when the user changes the value. |
| `size`               | `regular`              | `tiny` \| `small` \| `regular` \| `medium` \| `big`. See [Sizing](https://github.com/loomidev/loomiui/blob/main/packages/core/README.md#sizing).                                                                                                                    |
| `variant`            | `default`              | `default` \| `minimal` (bottom border only, no box)                                                                                                                                                                                                                 |
| `empty-placeholder`  | `No options available` | Text shown when there are no options.                                                                                                                                                                                                                               |
| `empty-action-label` | _(blank)_              | CTA label shown in the empty state.                                                                                                                                                                                                                                 |
| `empty-action-url`   | _(blank)_              | Optional URL to navigate to when the empty CTA is clicked.                                                                                                                                                                                                          |
| `prefix`             | _(blank)_              | Leading text affix, inside the field before the value.                                                                                                                                                                                                              |
| `prefix-icon`        | _(blank)_              | Leading icon-name affix (see `@loomidev/icons`).                                                                                                                                                                                                                    |
| `transparent-prefix` | `true`                 | Transparent (vs solid) leading affix. _(boolean)_                                                                                                                                                                                                                   |
| `no-clearing`        | `false`                | Remove the default bottom margin. _(boolean)_                                                                                                                                                                                                                       |

**Parts:** `trigger`, `prefix`, `panel`. **Methods:** `reset()`, `validate()`.

## Slots

| Slot        | Description                                                              |
| ----------- | ------------------------------------------------------------------------ |
| _(default)_ | Content placed inside the component.                                     |
| `prefix`    | Custom prefix content (overrides the `prefix`/`prefix-icon` attributes). |

## Events

| Event                | Description                                                           |
| -------------------- | --------------------------------------------------------------------- |
| `input`              | Fired when the user changes the selection, after `value` has updated. |
| `change`             | Fired when the user changes the selection.                            |
| `loomi-empty-action` | Fired when the empty-state action is activated.                       |
| `loomi-select`       | Fired when an option is selected.                                     |

Read or set the selection with `value` (a string, comma-joined when `multiple`) or `values` (a `string[]`). Setting either updates the trigger and the submitted form value without firing events. A user pick fires `input` then `change`, with `value` already updated. See the [value and events contract](https://github.com/loomidev/loomiui/blob/main/packages/core/README.md#value-and-events-contract).

## Full Example

```html
<loomi-select
  name="country"
  label="What is your nationality"
  data='[{"label":"France","value":"fr"},{"label":"Japan","value":"jp"}]'
  value-key="value"
  label-key="label"
  required
  selected-value="gh"
  searchable
  size="big"
></loomi-select>
```

<!-- BEGIN loomi-framework-guide -->

## Framework integration

`<loomi-select>` is a standard custom element, so the browser can use it in plain HTML, Blade, React, Vue, Angular, Svelte, Astro, and most other frameworks. The important beginner rule is: install the package, import it once before the tag is rendered, then write the Loomi tag in your template.

### Where to run commands

Run install commands from the app where you want to use this component. That means the folder that contains that app's `package.json`. Do not run these install commands from `packages/select` unless you are editing LoomiUI itself.

```bash
cd /path/to/your-app
npm install @loomidev/select lit
```

If you are contributing to LoomiUI itself, first move to the top-level `components` folder. That is where the main `package.json` for all packages lives, and `pnpm --filter ...` commands should be run from there:

```bash
cd /path/to/your-copy-of-loomiui/components
pnpm --filter @loomidev/select build
pnpm --filter @loomidev/select typecheck
```

### Choose your framework

<loomi-tabs>
<loomi-tab label="HTML" active>

Use the CDN version for prototypes, documentation pages, or a quick reproduction. The import map tells the browser where to find Lit, which Loomi components use internally.

```html
<script type="importmap">
  { "imports": { "lit": "https://esm.sh/lit@3.3.3", "lit/": "https://esm.sh/lit@3.3.3/" } }
</script>
<script type="module" src="https://esm.sh/@loomidev/select"></script>

<loomi-select
  name="country"
  label="Country"
  data='[{"label":"France","value":"fr"},{"label":"Japan","value":"jp"}]'
></loomi-select>
```

</loomi-tab>
<loomi-tab label="Bundlers and SPAs">

In Vite, Webpack, Parcel, Rollup, or a framework build pipeline, install the package and import it once in your main app JavaScript file. After that, you can use the Loomi tag anywhere in your app.

```js
import "@loomidev/select";
```

Because this is a form-capable component, give it a `name` when it should submit with a native `<form>`. Read its value with `new FormData(form).get("the-name")` just like you would for a built-in input.

This component accepts `data` as a JavaScript property. Use an HTML attribute only for simple strings; use a property when you pass arrays, objects, or functions.

```js
const el = document.querySelector("loomi-select");
el.data = [{ label: "France", value: "fr" }, { label: "Japan", value: "jp" }];
```

</loomi-tab>
<loomi-tab label="Blade">

Run the install command from your Laravel project root, then import the component in `resources/js/app.js`. If your project uses Laravel Vite, `npm run dev` and `npm run build` should also be run from the Laravel project root.

```bash
cd /path/to/your-laravel-app
npm install @loomidev/select lit
npm run dev
```

```js
// resources/js/app.js
import "@loomidev/select";
```

```blade
<loomi-select
  name="country"
  label="Country"
  data='[{"label":"France","value":"fr"},{"label":"Japan","value":"jp"}]'
></loomi-select>
```

</loomi-tab>
<loomi-tab label="React">

React can render Loomi tags directly. If you are on React 18, or if you need to pass arrays, objects, or functions, use a ref and assign those values after the component mounts.

```jsx
import { useEffect, useRef } from "react";
import "@loomidev/select";

export function LoomiExample() {
  const el = useRef(null);

  useEffect(() => {
    el.current.data = [{ label: "France", value: "fr" }, { label: "Japan", value: "jp" }];
  }, []);

  return <loomi-select ref={el}></loomi-select>;
}
```

If TypeScript does not recognize the Loomi tag in JSX, add it to your app's JSX type declarations.

</loomi-tab>
<loomi-tab label="Vue">

Import the package in the component that uses it, or once in your main Vue file. Vue templates can use Loomi tags directly. For arrays, objects, or functions, pass the value as a JavaScript property instead of as plain text.

```vue
<script setup>
import { onMounted, ref } from "vue";
import "@loomidev/select";

const el = ref(null);

onMounted(() => {
  el.value.data = [{ label: "France", value: "fr" }, { label: "Japan", value: "jp" }];
});
</script>

<template>
  <loomi-select ref="el"></loomi-select>
</template>
```

If Vue warns that the tag is an unknown component, configure `compilerOptions.isCustomElement` for tags that start with `loomi-` in your Vite or Vue config.

</loomi-tab>
<loomi-tab label="Angular">

Import the package once and tell Angular to allow custom HTML tags with `CUSTOM_ELEMENTS_SCHEMA`. For NgModule apps, add the schema to the module instead of the standalone component.

```ts
// app.component.ts
import { AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, Component, ElementRef, ViewChild } from "@angular/core";
import "@loomidev/select";

@Component({
  selector: "app-root",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <loomi-select #el></loomi-select>
  `,
})
export class AppComponent implements AfterViewInit {
  @ViewChild("el") el!: ElementRef<any>;

  ngAfterViewInit() {
    this.el.nativeElement.data = [{ label: "France", value: "fr" }, { label: "Japan", value: "jp" }];
  }
}
```

</loomi-tab>
<loomi-tab label="Svelte / Astro">

Svelte can import the package inside a component script. Astro can import it in the frontmatter of the page or layout where the tag appears.

```svelte
<script>
  import { onMount } from "svelte";
  import "@loomidev/select";

  let el;

  onMount(() => {
    el.data = [{ label: "France", value: "fr" }, { label: "Japan", value: "jp" }];
  });
</script>

<loomi-select bind:this={el}></loomi-select>
```

```astro
---
import "@loomidev/select";
---

<loomi-select
  name="country"
  label="Country"
  data='[{"label":"France","value":"fr"},{"label":"Japan","value":"jp"}]'
></loomi-select>
```

</loomi-tab>
</loomi-tabs>

### Server-side rendering notes

Frameworks such as Next.js, Nuxt, SvelteKit, and Astro sometimes render HTML on the server before browser-only code runs. If your framework complains, move the Loomi import to client-side code. In Next.js, that usually means a component with `"use client"`; in Nuxt, it often means a `.client.ts` plugin.

<!-- END loomi-framework-guide -->

<!-- bundle-size:start -->

## Bundle size

About **21.5 KB** minified and gzipped, including its styles and the shared `@loomidev/core` and `@loomidev/theme` code, and excluding `lit`. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/core`
- `@loomidev/icons`
- `@loomidev/theme`
