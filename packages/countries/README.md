# @loomidev/countries

`<loomi-countries>` - a searchable country dropdown with a flag icon beside every name.
Defaults to a full built-in country list (`mode="names"`); set `mode="phone"` to show
just the selected country's flag + dial code beside a phone-number input instead.
**Form-associated**: submits the ISO code under `name` in `names` mode, or the number in
E.164 form (`+233244123456`) in `phone` mode.

```bash
npm install @loomidev/countries lit
```

```js
import "@loomidev/countries";
```

## Basic Usage

Ships with its own built-in dataset of 250 countries (name, ISO 3166-1 alpha-2 code,
dial code, flag) - there's no `data` attribute to wire up.

```html
<loomi-countries name="country" label="Country"></loomi-countries>
```

### Selecting a Value

`selection` accepts a country name, an ISO alpha-2 code, or a dial code - whichever is
most convenient for the caller - and resolves to the canonical alpha-2 code.

```html
<loomi-countries selection="JP"></loomi-countries>
<loomi-countries selection="Japan"></loomi-countries>
<loomi-countries selection="+81"></loomi-countries>
```

`selection` isn't just a one-time initial value - setting it again later (as an
attribute or the `.selection` property) re-syncs the visible selection.

```js
document.querySelector("loomi-countries").selection = "NG"; // updates immediately
```

### Placeholder vs Label

Same convention as `<loomi-select>`: `placeholder` shows hint text that disappears once
something is selected; `label` is always visible and floats above the trigger once a
value is chosen.

```html
<loomi-countries placeholder="What is your nationality"></loomi-countries>
<loomi-countries label="Where are you from?" required></loomi-countries>
```

### Disabled & Readonly

```html
<loomi-countries disabled label="Country"></loomi-countries>
<loomi-countries readonly selection="JP" label="Country"></loomi-countries>
```

## Flags Load on Demand

The flag artwork is most of this component's size (about 36 KB gzipped), so it loads in a
separate file once the first `<loomi-countries>` connects. Until then each flag shows as a
plain disc of the same size. Bundlers split it out automatically. To start loading earlier,
call `loadCountryFlags()`:

```js
import { loadCountryFlags } from "@loomidev/countries";
loadCountryFlags();
```

Server-rendered HTML shows the disc, and the flags arrive after hydration.

## Phone Mode

Set `mode="phone"` to show just the selected country's flag (plus its dial code) beside
a `type="tel"` number field - one compound control instead of wiring up a select and an
input yourself with custom glue code.

```html
<loomi-countries mode="phone" name="phone" label="Phone number"></loomi-countries>
```

Pre-select the country the same way as in `names` mode. This is the default country:
the user can still pick another.

```html
<loomi-countries mode="phone" selection="GH" label="Phone number"></loomi-countries>
```

Picking a country from the panel automatically focuses the number field. The number
field always accepts digits only - letters and punctuation are stripped as you type,
the same way `<loomi-input numeric>` behaves. It also auto-formats those digits using
the selected country's typical national number layout - pick Japan and type
`312345678` and the field shows `(312)345-678`. Read `.value` for just what's in the
field.

The layout is a guide, not a limit. Many countries' mobile numbers are longer than their
usual layout, so digits past its end are kept and shown after it, up to the 15 digits
E.164 allows with the country code. No digit is dropped.

### Incomplete numbers

`validate-length` marks a number that doesn't fill the country's usual format as
incomplete, shows "This phone number is incomplete." and blocks submitting it, as
`required` does for an empty field. An empty field is left to `required`.

```html
<loomi-countries mode="phone" selection="GH" validate-length required label="Phone number"></loomi-countries>
```

This is a basic check, with no number rules or extra data: it counts digits against the
usual format. In a country whose numbers come in several lengths, the usual format can be
longer than some real numbers, so leave it off there, and always check numbers on your
server.

### What is submitted

The form gets the number in E.164 form, the format phone and SMS services expect: `+`,
the dial code and the national digits, with no spaces or formatting. A leading trunk `0`
is dropped, so a Ghanaian typing `024 412 3456` submits `+233244123456` (Italy, Vatican
City and San Marino keep theirs, as their numbers require). `formValue` returns the same
string.

A number typed or pasted with its country code, as `+233 24 412 3456` or
`00233 24 412 3456`, picks that country: at once for a paste, and when the field is left
for typing. Setting `value` to an E.164 number from script does the same.

```js
const el = document.querySelector("loomi-countries");
el.addEventListener("input", () => console.log(el.value)); // "(312)345-678"
```

About 20 territories (mostly ones that share a dial code with a parent country, like
Åland Islands) have no typical format in the underlying dataset - for those, the field
just accepts plain digits with no formatting.

### Overriding the Format With a Mask

Set `mask` to override the country's auto-detected format - same Alpine-style wildcards
as `<loomi-input>`'s `mask`: `9` any digit, `a` any letter, `*` any alphanumeric (in
practice only `9` is reachable here, since the field is already digit-only). Every
other character in the template is a literal inserted automatically.

```html
<loomi-countries mode="phone" mask="999.999.9999" label="Phone number"></loomi-countries>
```

`mask` only applies in `phone` mode; it's ignored in `names` mode. It belongs to the
country selected when it was set: when the user picks another country, or a number with a
different country code is typed or pasted, that country's own format takes over. Leave it
unset to use the selected country's own format.

## Searching

The dropdown panel always includes a search box - with 250 entries, scrolling to find
one isn't realistic, so unlike `<loomi-select>` this isn't behind a `searchable` flag.
Search matches the country name, its ISO code, or its dial code, so typing "81" finds
Japan in `phone` mode just as well as typing "jap" does.

## Reacting to Selection

```js
const el = document.querySelector("loomi-countries");
el.addEventListener("loomi-select", (e) => {
  console.log(e.detail); // { code: "JP", name: "Japan", dialCode: "+81" }
});
```

## Get the Selected Value on Form Submission

Every `<loomi-countries>` participates in `ElementInternals` form association, so its
value submits like a native form control under whatever `name` you gave it.

```js
new FormData(form).get("country"); // "JP" in `names` mode
new FormData(form).get("phone");   // "+81312345678" in `phone` mode
```

## Required Fields

```html
<loomi-countries required label="Country"></loomi-countries>
<loomi-countries mode="phone" required label="Phone number"></loomi-countries>
```

## Clearing

```js
document.querySelector("loomi-countries").reset();
```

## Sizes

```html
<loomi-countries size="small"></loomi-countries>
<loomi-countries size="regular"></loomi-countries>
<loomi-countries size="medium"></loomi-countries>
<loomi-countries size="big"></loomi-countries>
```

## Label inside the field

Use `label-position="inside"` to keep a compact label inside the top of the field,
with the selected country or phone number displayed beneath it:

```html
<loomi-countries label="Country" label-position="inside"></loomi-countries>
```

## Accessibility

- The trigger follows the WAI-ARIA [select-only combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/)
  pattern: `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded`, and
  `aria-controls` while open. Opening moves focus to the search box, which tracks the
  highlighted country with `aria-activedescendant`.
- In `names` mode the combobox and country list are named by `label`, else a forwarded
  `aria-label` on the host, else the placeholder; the selected country is read as the
  value. In `phone` mode the country-code button is the combobox, named "Select country
  code", and `label` names the phone number input.

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Highlight color

The option under the pointer, or reached with the arrow keys, is filled with the primary
color. Set `--loomi-option-hover-bg` and `--loomi-option-hover-fg` to change only these rows:

```css
loomi-countries {
  --loomi-option-hover-bg: #f1f5f9;
  --loomi-option-hover-fg: #0f172a;
}
```

Set them on `:root` to change every select, menu and picker list together.

## Dark mode

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

| Attribute           | Default              | Description                                                                                                                                                                                         |
| ------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`              | _(blank)_            | Submitted with the form.                                                                                                                                                                            |
| `error`             | _(blank)_            | An error supplied from outside (a server-side rejection). Shown below the control with `aria-invalid`, blocks submission with a `customError` validity, and clears when the user changes the value. |
| `mode`              | `names`              | `names` \| `phone`.                                                                                                                                                                                 |
| `placeholder`       | `Select a country`   | Trigger text when nothing is selected (`names` mode).                                                                                                                                               |
| `label`             | _(blank)_            | Floating label (takes precedence over placeholder).                                                                                                                                                 |
| `aria-label`        | _(blank)_            | Accessible name in `names` mode when there's no `label`; forwarded to the trigger and country list.                                                                                                 |
| `label-position`    | `default`            | `default` keeps the floating label; `inside` keeps a compact label inside the top of the field.                                                                                                     |
| `selection`         | _(blank)_            | Country name, ISO alpha-2 code, or dial code. Resolves to the alpha-2 code.                                                                                                                         |
| `value`             | _(blank)_            | The phone number portion, excluding the dial code (`phone` mode). Setting an E.164 number (`+233…`) also picks the country.                                                                         |
| `mask`              | _(blank)_            | Overrides the selected country's auto-detected formatting mask - `9`/`a`/`*` wildcards, same as `<loomi-input>` (`phone` mode only).                                                                |
| `disabled`          | `false`              | Disable the control. _(boolean)_                                                                                                                                                                    |
| `readonly`          | `false`              | Read-only (cannot open). _(boolean)_                                                                                                                                                                |
| `validate-length`   | `false`              | Phone mode: block a number shorter than the country's usual format. _(boolean)_                                                                                                                     |
| `required`          | `false`              | Marks the field required. _(boolean)_                                                                                                                                                               |
| `size`              | `regular`            | `tiny` \| `small` \| `regular` \| `medium` \| `big`. See [Sizing](https://github.com/loomidev/loomiui/blob/main/packages/core/README.md#sizing).                                                    |
| `empty-placeholder` | `No countries found` | Shown when a search matches nothing.                                                                                                                                                                |
| `invalid`           | `false`              | Reflects validity state; set automatically. _(boolean)_                                                                                                                                             |
| `locale`            | _(blank)_            | Locale for built-in strings (search box, placeholders, aria-labels).                                                                                                                                |
| `no-clearing`       | `false`              | Remove the default bottom margin. _(boolean)_                                                                                                                                                       |

**Parts:** `trigger`, `panel`, `field` (`phone` mode), `input` (`phone` mode).
**Methods:** `reset()`, `validate()`, `checkValidity()`, `reportValidity()`.

> Flags are circle-flags (HatScripts, MIT) rather than the more detailed flag-icons set - > at the ~20px size these render at, simplified circular artwork looks just as good and
> is roughly 10x lighter, and every flag gets the same circular footprint regardless of
> its native aspect ratio, which keeps names aligned down a long list.

## Events

| Event          | Description                                   |
| -------------- | --------------------------------------------- |
| `change`       | Fired when the value is committed or changed. |
| `input`        | Fired while the value is edited.              |
| `loomi-select` | Fired when a country is selected.             |

## Full Example

```html
<loomi-countries
  name="country"
  label="What is your nationality"
  selection="gh"
  required
></loomi-countries>

<loomi-countries
  mode="phone"
  name="phone"
  label="Phone number"
  selection="JP"
></loomi-countries>
```

<!-- BEGIN loomi-framework-guide -->

## Framework integration

`<loomi-countries>` is a standard custom element, so the browser can use it in plain HTML, Blade, React, Vue, Angular, Svelte, Astro, and most other frameworks. The important beginner rule is: install the package, import it once before the tag is rendered, then write the Loomi tag in your template.

### Where to run commands

Run install commands from the app where you want to use this component. That means the folder that contains that app's `package.json`. Do not run these install commands from `packages/countries` unless you are editing LoomiUI itself.

```bash
cd /path/to/your-app
npm install @loomidev/countries lit
```

If you are contributing to LoomiUI itself, first move to the top-level `components` folder. That is where the main `package.json` for all packages lives, and `pnpm --filter ...` commands should be run from there:

```bash
cd /path/to/your-copy-of-loomiui/components
pnpm --filter @loomidev/countries build
pnpm --filter @loomidev/countries typecheck
```

### Choose your framework

<loomi-tabs>
<loomi-tab label="HTML" active>

Use the CDN version for prototypes, documentation pages, or a quick reproduction. The import map tells the browser where to find Lit, which Loomi components use internally.

```html
<script type="importmap">
  { "imports": { "lit": "https://esm.sh/lit@3.3.3", "lit/": "https://esm.sh/lit@3.3.3/" } }
</script>
<script type="module" src="https://esm.sh/@loomidev/countries"></script>

<loomi-countries name="country" label="Country"></loomi-countries>
```

</loomi-tab>
<loomi-tab label="Bundlers and SPAs">

In Vite, Webpack, Parcel, Rollup, or a framework build pipeline, install the package and import it once in your main app JavaScript file. After that, you can use the Loomi tag anywhere in your app.

```js
import "@loomidev/countries";
```

Because this is a form-capable component, give it a `name` when it should submit with a native `<form>`. Read its value with `new FormData(form).get("the-name")` just like you would for a built-in input.

</loomi-tab>
<loomi-tab label="Blade">

Run the install command from your Laravel project root, then import the component in `resources/js/app.js`. If your project uses Laravel Vite, `npm run dev` and `npm run build` should also be run from the Laravel project root.

```bash
cd /path/to/your-laravel-app
npm install @loomidev/countries lit
npm run dev
```

```js
// resources/js/app.js
import "@loomidev/countries";
```

```blade
<loomi-countries
  name="country"
  label="Country"
></loomi-countries>
```

</loomi-tab>
<loomi-tab label="React">

React can render Loomi tags directly. If you need to set `selection` or `value` after mount, use a ref.

```jsx
import { useEffect, useRef } from "react";
import "@loomidev/countries";

export function LoomiExample() {
  const el = useRef(null);

  useEffect(() => {
    el.current.selection = "JP";
  }, []);

  return <loomi-countries ref={el} name="country" label="Country"></loomi-countries>;
}
```

If TypeScript does not recognize the Loomi tag in JSX, add it to your app's JSX type declarations.

</loomi-tab>
<loomi-tab label="Vue">

Import the package in the component that uses it, or once in your main Vue file. Vue templates can use Loomi tags directly.

```vue
<script setup>
import { onMounted, ref } from "vue";
import "@loomidev/countries";

const el = ref(null);

onMounted(() => {
  el.value.selection = "JP";
});
</script>

<template>
  <loomi-countries ref="el" name="country" label="Country"></loomi-countries>
</template>
```

If Vue warns that the tag is an unknown component, configure `compilerOptions.isCustomElement` for tags that start with `loomi-` in your Vite or Vue config.

</loomi-tab>
<loomi-tab label="Angular">

Import the package once and tell Angular to allow custom HTML tags with `CUSTOM_ELEMENTS_SCHEMA`. For NgModule apps, add the schema to the module instead of the standalone component.

```ts
// app.component.ts
import { AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, Component, ElementRef, ViewChild } from "@angular/core";
import "@loomidev/countries";

@Component({
  selector: "app-root",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <loomi-countries #el name="country" label="Country"></loomi-countries>
  `,
})
export class AppComponent implements AfterViewInit {
  @ViewChild("el") el!: ElementRef<any>;

  ngAfterViewInit() {
    this.el.nativeElement.selection = "JP";
  }
}
```

</loomi-tab>
<loomi-tab label="Svelte / Astro">

Svelte can import the package inside a component script. Astro can import it in the frontmatter of the page or layout where the tag appears.

```svelte
<script>
  import { onMount } from "svelte";
  import "@loomidev/countries";

  let el;

  onMount(() => {
    el.selection = "JP";
  });
</script>

<loomi-countries bind:this={el} name="country" label="Country"></loomi-countries>
```

```astro
---
import "@loomidev/countries";
---

<loomi-countries
  name="country"
  label="Country"
></loomi-countries>
```

</loomi-tab>
</loomi-tabs>

### Server-side rendering notes

Frameworks such as Next.js, Nuxt, SvelteKit, and Astro sometimes render HTML on the server before browser-only code runs. If your framework complains, move the Loomi import to client-side code. In Next.js, that usually means a component with `"use client"`; in Nuxt, it often means a `.client.ts` plugin.

<!-- END loomi-framework-guide -->

<!-- bundle-size:start -->

## Bundle size

About **61.2 KB** minified and gzipped, including its styles and the shared `@loomidev/core` and `@loomidev/theme` code, and excluding `lit`. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/core`
- `@loomidev/theme`
