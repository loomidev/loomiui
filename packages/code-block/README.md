# @loomidev/code-block

`<loomi-code-block>` displays source code with syntax highlighting, a header showing the
filename and language, and a copy button. The highlighting is built in and has no
third-party dependency; you can plug in Prism or Shiki when you need more.

```bash
npm install @loomidev/code-block lit
```

```js
import "@loomidev/code-block";
```

## Basic Usage

Write the code between the tags and name its `language`. The blank lines around the code and
the indentation it shares are removed, so you can indent it to match the page.

```html
<loomi-code-block language="js">
  const total = items.reduce((sum, item) => sum + item.price, 0);
  console.log(total);
</loomi-code-block>
```

The browser still reads that text as HTML, so `<` and `&` have to be written as `&lt;` and
`&amp;`, as in any `<pre>`. To show markup without escaping it, put it in a
`<script type="text/plain">`, which the browser leaves alone:

```html
<loomi-code-block language="html">
  <script type="text/plain">
    <loomi-button type="primary">Save changes</loomi-button>
  </script>
</loomi-code-block>
```

From JavaScript or a framework, set the `code` property instead. It needs no escaping, is
shown exactly as given, and wins over any text between the tags.

```js
document.querySelector("loomi-code-block").code = await response.text();
```

Code is always shown as text. It is never run or added to the page as HTML.

## Languages

| Language   | `language` values                                  |
| ---------- | -------------------------------------------------- |
| HTML, XML  | `html` `markup` `xml` `svg` `vue` `svelte` `blade` |
| Astro      | `astro`                                            |
| CSS        | `css` `scss` `less`                                |
| JavaScript | `js` `javascript` `mjs` `cjs` `jsx`                |
| TypeScript | `ts` `typescript` `tsx`                            |
| JSON       | `json` `jsonc`                                     |
| PHP        | `php`                                              |
| Shell      | `bash` `sh` `shell` `zsh`                          |
| SQL        | `sql`                                              |
| Python     | `py` `python`                                      |
| YAML       | `yaml` `yml`                                       |
| Diff       | `diff` `patch`                                     |
| Plain text | `text` `txt` `plaintext`, or leave `language` off  |

In a diff, added and removed lines get a background as well as a color, and keep their `+` and
`-` when copied. In an Astro file, the part between the `---` lines is highlighted as TypeScript.

Any other name is shown in the header as you wrote it, and the code is left uncolored. HTML
also highlights the contents of `<script>` and `<style>`, and PHP files can mix HTML with
`<?php ... ?>`.

The built-in highlighting recognizes tokens by pattern rather than parsing the language, which
keeps it small. Unusual syntax can be colored wrongly, but the code shown and copied is never
altered. Template syntax in `vue`, `svelte` and `blade` files is shown as plain text.

## Filename

Set `filename` to show a filename, or any short title, in the header.

```html
<loomi-code-block language="php" filename="routes/web.php">
  Route::get('/orders', [OrderController::class, 'index']);
</loomi-code-block>
```

## Line Numbers

Line numbers are never selected or copied along with the code.

```html
<loomi-code-block language="css" line-numbers>
  .card {
    border-radius: 0.875rem;
    padding: 1rem;
  }
</loomi-code-block>
```

## Highlighting Lines

`highlight-lines` takes line numbers, ranges, or a comma-separated mix of both.

```html
<loomi-code-block language="json" line-numbers highlight-lines="2,4-5">
  {
    "name": "storefront",
    "private": true,
    "scripts": {
      "build": "vite build"
    }
  }
</loomi-code-block>
```

## Wrapping Long Lines

Long lines scroll sideways. Set `wrap` to continue them on the next line instead.

```html
<loomi-code-block language="bash" wrap>
  curl -X POST https://api.example.com/v1/orders -H "Content-Type: application/json" -d @order.json
</loomi-code-block>
```

## Copy Button and Header

The copy button is shown by default, and copies the code as written. Turn off the button or
the language name with `"false"`. With no filename either, the header goes away too.

```html
<loomi-code-block language="bash" show-copy="false" show-language="false">
  npm install @loomidev/code-block lit
</loomi-code-block>
```

## Using Prism, Shiki or Another Highlighter

Set the `highlighter` property to a function that receives the code and the `language`, and
returns a list of tokens. Each token has a `text`, and either a `type` or a CSS `color`.

It can return a promise: the built-in highlighting is shown until it resolves. Return nothing
to use the built-in highlighting for that language, which is also what happens if it fails.

With [Prism](https://prismjs.com), whose token names are the ones `type` uses:

```js
import Prism from "prismjs";
import "prismjs/components/prism-ruby.js";

const flatten = (token, type) => {
  if (typeof token === "string") return [{ text: token, type }];
  return [token.content].flat().flatMap((child) => flatten(child, token.type));
};

document.querySelector("loomi-code-block").highlighter = (code, language) => {
  const grammar = Prism.languages[language];
  return grammar && Prism.tokenize(code, grammar).flatMap((token) => flatten(token));
};
```

With [Shiki](https://shiki.style), which gives colors:

```js
import { codeToTokensBase } from "shiki";

document.querySelector("loomi-code-block").highlighter = async (code, language) => {
  const lines = await codeToTokensBase(code, { lang: language, theme: "github-dark" });
  return lines.flatMap((line, index) => [
    ...(index ? [{ text: "\n" }] : []),
    ...line.map(({ content, color }) => ({ text: content, color })),
  ]);
};
```

Shiki's colors belong to its theme, so set `--loomi-code-bg` and `--loomi-code-text` to match.

## Styling

Each kind of token has a variable. Set them on the element, or on `:root` for every code block:

```css
:root {
  --loomi-code-keyword: #cf222e;
  --loomi-code-string: #0a3069;
}
```

| Variable                    | Used for                        |
| --------------------------- | ------------------------------- |
| `--loomi-code-bg`           | Background                      |
| `--loomi-code-text`         | Code with no color of its own   |
| `--loomi-code-font`         | Font family                     |
| `--loomi-code-font-size`    | Text size (`0.875rem`)          |
| `--loomi-code-highlight-bg` | Background of highlighted lines |
| `--loomi-code-line-number`  | Line numbers                    |
| `--loomi-code-comment`      | Comments                        |
| `--loomi-code-keyword`      | Keywords                        |
| `--loomi-code-string`       | Strings and attribute values    |
| `--loomi-code-number`       | Numbers and booleans            |
| `--loomi-code-function`     | Function names                  |
| `--loomi-code-type`         | Class names and types           |
| `--loomi-code-tag`          | Tags and variables              |
| `--loomi-code-property`     | Properties and attribute names  |
| `--loomi-code-punctuation`  | Punctuation and operators       |

The `header` and `code` parts can be styled directly, for example to limit the height:

```css
loomi-code-block::part(code) {
  max-height: 20rem;
}
```

## Accessibility

- The code is a group named after the `filename` or language. Set `label` to give it a better
  name.
- When the code scrolls, it can be focused with <kbd>Tab</kbd> and scrolled with the arrow
  keys. When it fits, it isn't a tab stop.
- Line numbers are hidden from screen readers in browsers that support alternative text for
  generated content.
- `highlight-lines` is visual only, so mention the lines that matter in the text around the
  code too.

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

The block takes the width of its container, and long lines scroll inside it rather than
widening the page. Code stays left to right on right-to-left pages.

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Dark mode

The colors are mixed from the theme's palette and text color, so they follow dark mode and
your own `--loomi-*` overrides without extra setup.

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

| Attribute         | Default   | Description                                                        |
| ----------------- | --------- | ------------------------------------------------------------------ |
| `code`            | _(blank)_ | The code to show. Falls back to the text between the tags.         |
| `language`        | _(blank)_ | Language to highlight. See [Languages](#languages).                |
| `filename`        | _(blank)_ | Filename or short title shown in the header.                       |
| `line-numbers`    | `false`   | Number every line. _(boolean)_                                     |
| `highlight-lines` | _(blank)_ | Lines to draw attention to, such as `2,4-6`.                       |
| `wrap`            | `false`   | Wrap long lines instead of scrolling sideways. _(boolean)_         |
| `show-copy`       | `true`    | Show the copy button. _(boolean)_                                  |
| `show-language`   | `true`    | Show the language name in the header. _(boolean)_                  |
| `label`           | _(blank)_ | Accessible name of the code. Defaults to the filename or language. |
| `locale`          | _(blank)_ | Locale for the built-in text. Defaults to the page-wide locale.    |

`highlighter` is a property only. See
[Using Prism, Shiki or Another Highlighter](#using-prism-shiki-or-another-highlighter).

## Slots

| Slot        | Description                                    |
| ----------- | ---------------------------------------------- |
| _(default)_ | The code, as text. Ignored when `code` is set. |

## Events

| Event              | Detail             | Description                       |
| ------------------ | ------------------ | --------------------------------- |
| `loomi-copied`     | `{ value }`        | The code was copied successfully. |
| `loomi-copy-error` | `{ value, error }` | Copying failed.                   |

```js
document.querySelector("loomi-code-block").addEventListener("loomi-copied", (event) => {
  console.log(event.detail.value);
});
```

<!-- BEGIN loomi-framework-guide -->

## Framework integration

`<loomi-code-block>` is a standard custom element, so the browser can use it in plain HTML, Blade, React, Vue, Angular, Svelte, Astro, and most other frameworks. The important beginner rule is: install the package, import it once before the tag is rendered, then write the Loomi tag in your template.

### Where to run commands

Run install commands from the app where you want to use this component. That means the folder that contains that app's `package.json`. Do not run these install commands from `packages/code-block` unless you are editing LoomiUI itself.

```bash
cd /path/to/your-app
npm install @loomidev/code-block lit
```

If you are contributing to LoomiUI itself, first move to the top-level `components` folder. That is where the main `package.json` for all packages lives, and `pnpm --filter ...` commands should be run from there:

```bash
cd /path/to/your-copy-of-loomiui/components
pnpm --filter @loomidev/code-block build
pnpm --filter @loomidev/code-block typecheck
```

### Choose your framework

<loomi-tabs>
<loomi-tab label="HTML" active>

Use the CDN version for prototypes, documentation pages, or a quick reproduction. The import map tells the browser where to find Lit, which Loomi components use internally.

```html
<script type="importmap">
  { "imports": { "lit": "https://esm.sh/lit@3.3.3", "lit/": "https://esm.sh/lit@3.3.3/" } }
</script>
<script type="module" src="https://esm.sh/@loomidev/code-block"></script>

<loomi-code-block language="js" filename="cart.js">
  const total = price * quantity;
</loomi-code-block>
```

</loomi-tab>
<loomi-tab label="Bundlers and SPAs">

In Vite, Webpack, Parcel, Rollup, or a framework build pipeline, install the package and import it once in your main app JavaScript file. After that, you can use the Loomi tag anywhere in your app.

```js
import "@loomidev/code-block";
```

</loomi-tab>
<loomi-tab label="Blade">

Run the install command from your Laravel project root, then import the component in `resources/js/app.js`. If your project uses Laravel Vite, `npm run dev` and `npm run build` should also be run from the Laravel project root.

```bash
cd /path/to/your-laravel-app
npm install @loomidev/code-block lit
npm run dev
```

```js
// resources/js/app.js
import "@loomidev/code-block";
```

```blade
<loomi-code-block language="js" filename="cart.js">
  const total = price * quantity;
</loomi-code-block>
```

</loomi-tab>
<loomi-tab label="React">

React can render Loomi tags directly. If you are on React 18, or if you need to pass arrays, objects, or functions, use a ref and assign those values after the component mounts.

```jsx
import "@loomidev/code-block";

export function LoomiExample() {
  return (
    <loomi-code-block language="js" filename="cart.js">
      const total = price * quantity;
    </loomi-code-block>
  );
}
```

JSX reads `{`, `}` and `<` in the text between the tags as its own syntax, so pass anything beyond a simple line as a string: `<loomi-code-block language="js" code={source} />`.

If TypeScript does not recognize the Loomi tag in JSX, add it to your app's JSX type declarations.

</loomi-tab>
<loomi-tab label="Vue">

Import the package in the component that uses it, or once in your main Vue file. Vue templates can use Loomi tags directly. For arrays, objects, or functions, pass the value as a JavaScript property instead of as plain text.

```vue
<script setup>
import "@loomidev/code-block";
</script>

<template>
  <loomi-code-block language="js" filename="cart.js">
    const total = price * quantity;
  </loomi-code-block>
</template>
```

If Vue warns that the tag is an unknown component, configure `compilerOptions.isCustomElement` for tags that start with `loomi-` in your Vite or Vue config.

</loomi-tab>
<loomi-tab label="Angular">

Import the package once and tell Angular to allow custom HTML tags with `CUSTOM_ELEMENTS_SCHEMA`. For NgModule apps, add the schema to the module instead of the standalone component.

```ts
// app.component.ts
import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";
import "@loomidev/code-block";

@Component({
  selector: "app-root",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <loomi-code-block language="js" filename="cart.js">
      const total = price * quantity;
    </loomi-code-block>
  `,
})
export class AppComponent {}
```

</loomi-tab>
<loomi-tab label="Svelte / Astro">

Svelte can import the package inside a component script. Astro can import it in the frontmatter of the page or layout where the tag appears.

```svelte
<script>
  import "@loomidev/code-block";
</script>

<loomi-code-block language="js" filename="cart.js">
  const total = price * quantity;
</loomi-code-block>
```

```astro
---
import "@loomidev/code-block";
---

<loomi-code-block language="js" filename="cart.js">
  const total = price * quantity;
</loomi-code-block>
```

</loomi-tab>
</loomi-tabs>

### Server-side rendering notes

Frameworks such as Next.js, Nuxt, SvelteKit, and Astro sometimes render HTML on the server before browser-only code runs. If your framework complains, move the Loomi import to client-side code. In Next.js, that usually means a component with `"use client"`; in Nuxt, it often means a `.client.ts` plugin.

<!-- END loomi-framework-guide -->

<!-- bundle-size:start -->

## Bundle size

About **19.6 KB** minified and gzipped, including its styles and the shared `@loomidev/core` and `@loomidev/theme` code, and excluding `lit`. Icons load one at a time, on first use, and aren't included. Importing `@loomidev/icons/all` to load every Heroicon up front makes it 92.5 KB. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/clipboard`
- `@loomidev/core`
