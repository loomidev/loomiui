# @loomidev/code-block

`<loomi-code-block>` displays source code with syntax highlighting, a header showing the
filename and language, and a copy button. It can number lines, draw attention to some of
them, show changes as a diff, and wrap or scroll long lines. The highlighting is built in
and has no third-party dependency; you can plug in Prism or Shiki when you need more.

```bash
npm install @loomidev/code-block lit
```

```js
import "@loomidev/code-block";
```

**Code block or clipboard?** `<loomi-code-block>` is for code people read. To put a copy
button next to a short value such as an API key or an invoice number, use
[`<loomi-clipboard>`](../clipboard).

## Basic Usage

Write the code between the tags and name its `language`. The blank lines around the code and
the indentation it shares are removed, so you can indent it to match the page.

```html
<loomi-code-block language="js">
  const total = items.reduce((sum, item) => sum + item.price, 0);
  console.log(`You owe ${total.toFixed(2)}`);
</loomi-code-block>
```

Code is always shown as text. It is never run or added to the page as HTML.

## Ways to Provide the Code

There are three, depending on where the code comes from.

| Way                                   | Best for                                    | Escaping                            |
| ------------------------------------- | ------------------------------------------- | ----------------------------------- |
| Text between the tags                 | Short snippets with no markup in them       | Write `<` as `&lt;`, `&` as `&amp;` |
| A `<script type="text/plain">` inside | HTML, or anything else full of `<`          | None                                |
| The `code` property or attribute      | Code from JavaScript, an API or a framework | None from JavaScript                |

### Text Between the Tags

The browser reads this text as HTML first, so `<` and `&` have to be escaped, as in any
`<pre>`.

```html
<loomi-code-block language="ts">
  const names: Array&lt;string&gt; = [];
  if (names.length &lt; 3 &amp;&amp; isReady) load();
</loomi-code-block>
```

### Showing HTML

The browser leaves the contents of a `<script type="text/plain">` alone, so markup inside it
needs no escaping:

```html
<loomi-code-block language="html">
  <script type="text/plain">
    <loomi-button type="primary" icon="check">Save changes</loomi-button>
    <p>Terms &amp; conditions apply.</p>
  </script>
</loomi-code-block>
```

The one thing it can't hold is a closing `</script>` tag, which would end it early. Use the
`code` property for code that has one.

### From JavaScript

Set the `code` property. It is shown exactly as given, apart from a line break at the very
end, and wins over any text between the tags. Set it again at any time to show something else.

```html
<loomi-code-block id="from-js" language="json" filename="order.json"></loomi-code-block>

<script type="module">
  const order = { id: "ord_2048", status: "paid", items: [{ sku: "TEE-M", quantity: 2 }] };
  document.getElementById("from-js").code = JSON.stringify(order, null, 2);
</script>
```

To show a file, fetch it first:

```js
const response = await fetch("/examples/checkout.js");
document.querySelector("loomi-code-block").code = await response.text();
```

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

Any other name is shown in the header as you wrote it, and the code is left uncolored. Leave
`language` off for plain text with no name in the header.

### HTML and CSS

HTML also highlights the contents of `<script>` and `<style>`.

```html
<loomi-code-block language="html">
  <script type="text/plain">
    <!-- Shown until the cart loads -->
    <section class="cart" aria-busy="true">
      <h2>Your cart</h2>
      <style>.cart { padding: 1rem; }</style>
    </section>
  </script>
</loomi-code-block>

<loomi-code-block language="css" style="margin-top: 1rem">
  @media (min-width: 40rem) {
    .cart > .item:hover {
      background: var(--loomi-surface-hover, #f3f4f6);
      padding: 0.75rem 1rem;
    }
  }
</loomi-code-block>
```

### TypeScript, JSX and Astro

In JSX, the text between tags stays uncolored while `{expressions}` are highlighted. In an
Astro file, the part between the `---` lines is highlighted as TypeScript.

```html
<loomi-code-block language="tsx" filename="SaveButton.tsx">
  <script type="text/plain">
    interface Props { label?: string; onSave: () => Promise<void>; }
    export function SaveButton({ label = "Save", onSave }: Props) {
      const [saving, setSaving] = useState<boolean>(false);
      return <Button disabled={saving} onClick={onSave}>Don't lose it: {label}</Button>;
    }
  </script>
</loomi-code-block>

<loomi-code-block language="astro" filename="index.astro" style="margin-top: 1rem">
  <script type="text/plain">
    ---
    import "@loomidev/button";
    const plans: string[] = ["Starter", "Team"];
    ---
    <ul>
      {plans.map((plan) => <li>{plan} plan</li>)}
    </ul>
  </script>
</loomi-code-block>
```

### Server and Data Languages

PHP files can mix HTML with `<?php ... ?>`.

```html
<loomi-code-block language="php">
  Route::get('/orders/{order}', function (Order $order) {
      return view('orders.show', ['order' => $order->load('items')]);
  });
</loomi-code-block>

<loomi-code-block language="python" style="margin-top: 1rem">
  @app.route("/orders")
  def list_orders(limit: int = 20):
      """Newest orders first."""
      return [order.to_dict() for order in Order.recent(limit)]
</loomi-code-block>

<loomi-code-block language="sql" style="margin-top: 1rem">
  SELECT customer_id, COUNT(*) AS orders, SUM(total) AS spent
  FROM orders
  WHERE status = 'paid' -- ignore drafts
  GROUP BY customer_id;
</loomi-code-block>

<loomi-code-block language="yaml" style="margin-top: 1rem">
  name: Deploy
  on:
    push: { branches: [main] }
  jobs:
    build:
      runs-on: ubuntu-latest
      timeout-minutes: 10
</loomi-code-block>
```

### How Accurate Is It?

The built-in highlighting recognizes tokens by pattern rather than parsing the language, which
keeps it small. Unusual syntax can be colored wrongly, but the code shown and copied is never
altered. Template syntax in `vue`, `svelte` and `blade` files, such as `{{ total }}` or
`@if`, is shown as plain text. When you need more, bring
[your own highlighter](#using-your-own-highlighter).

## Filename

Set `filename` to show a filename, or any short title, in the header. A name too long for the
header is cut off with an ellipsis. It also becomes the accessible name of the code.

```html
<loomi-code-block language="php" filename="routes/web.php">
  Route::get('/orders', [OrderController::class, 'index']);
</loomi-code-block>
```

## Line Numbers

Add `line-numbers` when the text around the code refers to lines. The numbers are never
selected or copied along with the code.

```html
<loomi-code-block language="css" line-numbers>
  .card {
    border-radius: 0.875rem;
    padding: 1rem;
  }
</loomi-code-block>
```

## Highlighting Lines

`highlight-lines` gives lines a tinted background and a marker at the start. It works with or
without line numbers.

```html
<loomi-code-block language="json" line-numbers highlight-lines="2,4-6">
  {
    "name": "storefront",
    "private": true,
    "scripts": {
      "build": "vite build"
    }
  }
</loomi-code-block>
```

| Value     | Highlights             |
| --------- | ---------------------- |
| `3`       | Line 3                 |
| `2,5`     | Lines 2 and 5          |
| `4-6`     | Lines 4 to 6           |
| `1,4-6,9` | Lines 1, 4 to 6, and 9 |

Lines are counted from 1, after the blank lines around the code are removed. Numbers past the
end, and anything that isn't a number or a range, are ignored.

### Walking Through Code

Change `highlightLines` from JavaScript to move the reader's attention along:

```html
<loomi-code-block id="walkthrough" language="js" line-numbers highlight-lines="1">
  const cart = await loadCart(userId);
  const total = cart.items.reduce((sum, item) => sum + item.price, 0);
  await charge(cart.card, total);
</loomi-code-block>
<div style="display: flex; gap: 0.5rem; margin-top: 1rem">
  <loomi-button size="small" type="secondary" data-lines="1">1. Load the cart</loomi-button>
  <loomi-button size="small" type="secondary" data-lines="2">2. Add it up</loomi-button>
  <loomi-button size="small" type="secondary" data-lines="3">3. Take payment</loomi-button>
</div>

<script type="module">
  const walkthrough = document.getElementById("walkthrough");
  for (const button of document.querySelectorAll("[data-lines]")) {
    button.addEventListener("click", () => {
      walkthrough.highlightLines = button.dataset.lines;
    });
  }
</script>
```

## Showing Changes

Set `language="diff"` to show what changed. Lines starting with `+` and `-` get a color and a
background, and the file headers and `@@` lines are set apart from them.

```html
<loomi-code-block language="diff" filename="cart.js">
  --- a/cart.js
  +++ b/cart.js
  @@ -1,3 +1,4 @@
   const items = await loadCart();
  -const total = items.length * 10;
  +const total = items.reduce((sum, item) => sum + item.price, 0);
  +if (!total) return;
   await charge(total);
</loomi-code-block>
```

The output of `git diff` works as it is. The headers are optional, so a few `+` and `-` lines
are enough for a short example. The `+` and `-` are part of the text, so they are copied too,
and the meaning never depends on color alone.

## Long Code

### Long Lines

Lines that don't fit scroll sideways inside the block. Set `wrap` to continue them on the next
line instead, which suits commands and prose. Wrapping only changes how the code looks: no line
breaks are added when it is copied.

```html
<loomi-code-block language="bash">
  curl -X POST https://api.example.com/v1/orders -H "Content-Type: application/json" -H "Accept: application/json" -d @order.json
</loomi-code-block>

<loomi-code-block language="bash" wrap style="margin-top: 1rem">
  curl -X POST https://api.example.com/v1/orders -H "Content-Type: application/json" -H "Accept: application/json" -d @order.json
</loomi-code-block>
```

### Many Lines

The block grows to fit its code. To limit it, set a height on the `code` part, and the code
scrolls while the header stays in place:

```html
<style>
  .short-code::part(code) {
    max-height: 8rem;
  }
</style>

<loomi-code-block class="short-code" language="js" filename="statuses.js" line-numbers>
  export const statuses = {
    draft: "Draft",
    pending: "Waiting for payment",
    paid: "Paid",
    packed: "Packed",
    shipped: "On its way",
    delivered: "Delivered",
    returned: "Returned",
    refunded: "Refunded",
  };
</loomi-code-block>
```

## Copy Button and Header

The copy button is shown by default. It copies the code as written, without line numbers, and
then says "Copied". Hide the button or the language name by setting it to `"false"`. With
neither of those and no filename, the header goes away too.

```html
<loomi-code-block language="bash" show-language="false">
  npm install @loomidev/code-block lit
</loomi-code-block>

<loomi-code-block language="bash" show-copy="false" show-language="false" style="margin-top: 1rem">
  npm install @loomidev/code-block lit
</loomi-code-block>
```

### Reacting to a Copy

`loomi-copied` fires after the code is copied, and `loomi-copy-error` if the browser refuses.
Both bubble, so one listener can cover a whole page:

```js
document.addEventListener("loomi-copied", (event) => {
  if (!event.target.matches("loomi-code-block")) return;
  analytics.track("Code copied", { filename: event.target.filename });
});
```

## Switching Between Versions

Put one code block in each tab of [`<loomi-tabs>`](../tab) to offer the same thing in several
languages or package managers:

```html
<loomi-tabs>
  <loomi-tab label="npm" active>
    <loomi-code-block language="bash">npm install @loomidev/code-block lit</loomi-code-block>
  </loomi-tab>
  <loomi-tab label="pnpm">
    <loomi-code-block language="bash">pnpm add @loomidev/code-block lit</loomi-code-block>
  </loomi-tab>
  <loomi-tab label="Yarn">
    <loomi-code-block language="bash">yarn add @loomidev/code-block lit</loomi-code-block>
  </loomi-tab>
</loomi-tabs>
```

## Code Blocks from Markdown

Most Markdown tools produce `<pre><code class="language-js">`. This swaps each of those for a
code block:

```js
for (const code of document.querySelectorAll("pre > code")) {
  const block = document.createElement("loomi-code-block");
  block.language = /language-(\S+)/.exec(code.className)?.[1] ?? "";
  block.code = code.textContent;
  code.parentElement.replaceWith(block);
}
```

## Using Your Own Highlighter

Set the `highlighter` property to a function that receives the code and the `language`, and
returns a list of tokens. This one colors log files, which aren't built in:

```html
<loomi-code-block id="log" language="log" filename="server.log">
  09:14:02 INFO Listening on port 3000
  09:14:31 WARN Slow query on orders
  09:15:10 ERROR Payment provider timed out
</loomi-code-block>

<script type="module">
  const levels = { INFO: "string", WARN: "number", ERROR: "tag" };
  document.getElementById("log").highlighter = (code) =>
    code.split(/(\b(?:INFO|WARN|ERROR)\b|\d\d:\d\d:\d\d)/).map((text) => ({
      text,
      type: levels[text] ?? (/^\d\d:/.test(text) ? "comment" : undefined),
    }));
</script>
```

| Token field | Description                                                                     |
| ----------- | ------------------------------------------------------------------------------- |
| `text`      | The piece of code. Joined together, the tokens should give back the whole code. |
| `type`      | What it is, from the list below. Leave it out for plain text.                   |
| `color`     | Any CSS color, used instead of the one `type` gives.                            |

The types with a color are `comment`, `keyword`, `string`, `regex`, `attr-value`, `number`,
`boolean`, `constant`, `function`, `class-name`, `builtin`, `tag`, `selector`, `variable`,
`property`, `attr-name`, `punctuation`, `operator`, `inserted` and `deleted`.

The function can also return a promise: the built-in highlighting is shown until it resolves.
Return nothing to use the built-in highlighting for that language, which is also what happens
if the function fails. The copy button always copies the original code.

### Prism and Shiki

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

Each kind of token has a variable. Set them on `:root` for every code block, or on one element:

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

### A Block That Is Always Dark

The colors are mixed from the theme's tokens, so changing those on one block gives it a whole
new look without setting each token color:

```html
<style>
  .always-dark {
    --loomi-surface: #1e293b;
    --loomi-surface-muted: #0f172a;
    --loomi-surface-border: #334155;
    --loomi-surface-hover: #334155;
    --loomi-text: #f1f5f9;
    --loomi-text-secondary: #e2e8f0;
    --loomi-text-muted: #cbd5e1;
    --loomi-text-faint: #94a3b8;
    --loomi-code-highlight-bg: rgb(99 102 241 / 0.3);
  }
</style>

<loomi-code-block class="always-dark" language="js" filename="theme.js" line-numbers highlight-lines="2">
  import { applyLoomiTheme } from "@loomidev/theme-switcher";
  applyLoomiTheme("dark"); // or "light"
</loomi-code-block>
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

## Translation

The copy button's labels and the default accessible name are translated with the rest of
LoomiUI. Use `setLoomiLocale()` from `@loomidev/core` for the whole page, or `locale` for one
block. The code itself is marked as not to be translated, so browser translation leaves it alone.

```html
<loomi-code-block locale="fr" language="js" filename="panier.js">
  const total = prix * quantite;
</loomi-code-block>
```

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

### Properties (JS)

| Property      | Type                                            | Description                                                                   |
| ------------- | ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `highlighter` | `(code, language) => tokens \| Promise<tokens>` | Replaces the built-in highlighting. See [above](#using-your-own-highlighter). |

## Slots

| Slot        | Description                                    |
| ----------- | ---------------------------------------------- |
| _(default)_ | The code, as text. Ignored when `code` is set. |

## CSS Parts

| Part     | Description                                             |
| -------- | ------------------------------------------------------- |
| `header` | The bar holding the filename, language and copy button. |
| `code`   | The scrolling `<pre>` around the code.                  |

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

## Full Example

```html
<loomi-code-block
  language="js"
  filename="checkout.js"
  label="Example checkout function"
  line-numbers
  highlight-lines="2,4-5"
>
  import { formatMoney } from "./money.js";
  const VAT = 0.15; // Standard rate
  export async function checkout(cart, currency = "USD") {
    const net = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = net * (1 + VAT);
    const response = await fetch(`/api/orders/${cart.id}`, { method: "POST" });
    return response.ok ? formatMoney(total, currency) : null;
  }
</loomi-code-block>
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

### Code with braces in a template

Most frameworks give `{`, `{{` or `@` a meaning of their own in templates, including in the
text between the tags. For anything beyond a simple line, pass the code as a string, or tell
the framework to leave it alone:

| Framework | Pass a string                             | Or leave the text alone                       |
| --------- | ----------------------------------------- | --------------------------------------------- |
| React     | `<loomi-code-block code={source} />`      | –                                             |
| Vue       | `<loomi-code-block :code="source" />`     | `v-pre` on the tag                            |
| Angular   | `<loomi-code-block [code]="source">`      | `ngNonBindable` on the tag, for `{{ }}`       |
| Svelte    | `<loomi-code-block code={source} />`      | –                                             |
| Astro     | `<loomi-code-block code={source} />`      | `is:raw` on the tag                           |
| Blade     | `<loomi-code-block code="{{ $source }}">` | `@verbatim` … `@endverbatim` around the block |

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
