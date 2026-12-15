# @loomidev/ssr

Server-renders the `<loomi-*>` elements in an HTML page, from any stack that can run Node. Pages
arrive styled, before any JavaScript loads.

```bash
npm install @loomidev/ssr lit
```

## Usage

Import the components your pages use, then pass the HTML through:

```js
import "@loomidev/components/button";
import { renderLoomiInHtml } from "@loomidev/ssr";

const page = renderLoomiInHtml("<main><loomi-button>Save</loomi-button></main>");
```

Each element gets its shadow DOM as a `<template shadowrootmode="open">`. The rest of the page is
returned exactly as it was. Elements whose component isn't imported, or that have no closing
tag, are left for the browser, with a console warning.

### Astro

```ts
// src/middleware.ts
import "@loomidev/components/button";
import { loomiMiddleware } from "@loomidev/ssr/astro";

export const onRequest = loomiMiddleware();
```

### Vite (static HTML)

```js
// vite.config.js
import "@loomidev/components/button";
import { loomiSsr } from "@loomidev/ssr/vite";

export default { plugins: [loomiSsr()] };
```

### Rails, Laravel, Django

Run `renderLoomiInHtml()` over the built pages in a Node build step, or from a small Node
service for pages rendered per request.

## Loading components in the browser

To have Lit take over the server-rendered markup instead of rendering it again, install the
hydration support first, then load the components with a **dynamic** import:

```js
import "@loomidev/ssr/hydrate";

await import("./components.js"); // imports the LoomiUI components
```

With two static imports, a bundler can move `lit` ahead of the hydration support. The components
then render again from scratch, so nothing breaks, but the work done on the server is lost.

`@loomidev/ssr/hydrate` is Lit's own hydration support
(`@lit-labs/ssr-client/lit-element-hydrate-support.js`) with one fix, so use it in place of that
import. With Lit's alone, a value your script changes just after a component loads can be missed:
a select's form value changes, for example, but the page still shows the old label. If you change
an attribute before the component has loaded, wait for it first:

```js
await customElements.whenDefined("loomi-select");
select.setAttribute("selected-value", "donor");
```

## Page size

Every server-rendered element carries its own styles. By default the color palette is written once
in the page's `<head>` instead of in each element. To move the rest out too, pass `stylesheet`
and serve the files it gives you:

```js
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("dist/loomi", { recursive: true });
const page = renderLoomiInHtml(html, {
  stylesheet: (css, name) => {
    writeFileSync(`dist/loomi/${name}.css`, css);
    return `/loomi/${name}.css`;
  },
});
```

Elements of the same kind then share one cached file. `name` is a hash of the content, so the
files can be cached forever.

## Options

| Option        | Default      | Description                                                                              |
| ------------- | ------------ | ---------------------------------------------------------------------------------------- |
| `shareTokens` | `true`       | Writes the palette once per page. `false` keeps each element self-contained.             |
| `stylesheet`  | _(none)_     | `(css, name) => url`. Moves styles into files you serve.                                 |
| `onSkip`      | console warn | `(tag, reason) => void`. Called for each element left unrendered. Throw to fail a build. |

Components that read their children to decide what to render, such as `<loomi-select>` with
`<option>` elements, fill that part in once they load in the browser.

## Dependencies

- `@loomidev/theme`
