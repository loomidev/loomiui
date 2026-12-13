# @loomidev/navbar

`<loomi-navbar>` is a site header: your brand, a row of links, and actions such as a sign-up
button. On small screens the links and actions move into a drawer.

```bash
npm install @loomidev/navbar lit
```

```js
import "@loomidev/navbar";
```

## Basic Usage

Links are plain `<a>` elements. Mark the current page with `aria-current="page"`.

```html
<loomi-navbar sticky>
  <a slot="brand" href="/">Acme</a>

  <a href="/pricing" aria-current="page">Pricing</a>
  <a href="/docs">Docs</a>
  <a href="/blog">Blog</a>

  <loomi-button slot="actions" size="small">Sign up</loomi-button>
</loomi-navbar>
```

## Collapsing

Below `collapse-below` (`768px` by default) a menu button replaces the links and actions, and
opens them in a drawer. `collapse-below="0"` keeps the bar as it is at every width.

Put anything that should stay in the bar, such as a cart or search button, in `pinned`:

```html
<loomi-navbar collapse-below="60rem">
  <a slot="brand" href="/">Acme</a>
  <a href="/shop">Shop</a>
  <loomi-button slot="pinned" icon="shopping-cart" size="small">Cart</loomi-button>
</loomi-navbar>
```

Your links stay where they are in the page, even while the drawer is open, so your own CSS and
event listeners keep working. Following a link, pressing <kbd>Esc</kbd> or pressing outside
closes the drawer.

## Layout and styling

`align` places the links at the `start`, `center` or `end` of the free space. To line the bar's
content up with a centered page, cap its width:

```css
loomi-navbar {
  --loomi-navbar-max-width: 72rem;
  --loomi-navbar-height: 5rem;
}
```

## Accessibility

loomi-navbar renders a `<header>` containing a `<nav>` named by `label`, so don't wrap it in a
`<header>` of your own. The drawer is a modal `<dialog>`: focus stays inside it and returns to
the menu button.

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

The bar fills its container. Server-rendered pages collapse correctly before any JavaScript runs.

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Dark mode

loomi-navbar uses the semantic surface, border and text tokens, so it follows the active theme.

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

| Attribute        | Default   | Description                                                                                 |
| ---------------- | --------- | ------------------------------------------------------------------------------------------- |
| `label`          | `Main`    | Names the links' `<nav>` for screen readers.                                                |
| `collapse-below` | `768px`   | Screen width below which the links move into the drawer, in `px`, `em` or `rem`. `0` never. |
| `align`          | `start`   | Where the links sit: `start`, `center` or `end`.                                            |
| `sticky`         | `false`   | Keeps the bar at the top while the page scrolls.                                            |
| `borderless`     | `false`   | Removes the line under the bar.                                                             |
| `locale`         | _(blank)_ | Locale for the built-in text.                                                               |

## Slots

| Slot        | Description                                           |
| ----------- | ----------------------------------------------------- |
| _(default)_ | Links.                                                |
| `brand`     | Logo or site name. Always visible.                    |
| `actions`   | Buttons at the end of the bar. Moves into the drawer. |
| `pinned`    | Buttons that stay in the bar beside the menu button.  |

## Events

| Event         | Description            |
| ------------- | ---------------------- |
| `loomi-open`  | The drawer opened.     |
| `loomi-close` | The drawer is closing. |

## Methods

| Method        | Description                                        |
| ------------- | -------------------------------------------------- |
| `openMenu()`  | Opens the drawer. Does nothing when not collapsed. |
| `closeMenu()` | Closes the drawer.                                 |

## CSS custom properties

| Property                    | Default       | Description                    |
| --------------------------- | ------------- | ------------------------------ |
| `--loomi-navbar-height`     | `4rem`        | Height of the bar.             |
| `--loomi-navbar-max-width`  | `none`        | Widest the bar's content gets. |
| `--loomi-navbar-padding`    | `1rem`        | Space at each side of the bar. |
| `--loomi-navbar-background` | surface color | Background of the bar.         |
| `--loomi-navbar-z-index`    | `30`          | Stacking order when `sticky`.  |
| `--loomi-nav-drawer-width`  | `20rem`       | Width of the drawer.           |

Parts: `bar`, `links`, `actions`, `menu-button`, `drawer`.

## Dependencies

- `@loomidev/core`
- `@loomidev/icons`
