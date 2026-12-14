# @loomidev/side-nav

`<loomi-side-nav>` is an in-container navigation rail that slides between a full
navigation, an icon-only rail, and a hidden state.

```bash
npm install @loomidev/side-nav lit
```

```js
import "@loomidev/side-nav";
```

## Basic Usage

Place it inside the layout column that should own the navigation space.

```html
<loomi-side-nav label="Workspace" collapsible>
  <loomi-side-nav-item icon="home" label="Home" href="/" active></loomi-side-nav-item>
  <loomi-side-nav-item icon="calendar" label="Calendar" href="/calendar"></loomi-side-nav-item>
  <loomi-side-nav-item icon="cog-6-tooth" label="Settings" href="/settings"></loomi-side-nav-item>
</loomi-side-nav>
```

`collapsible` is opt-in. Its top-right control smoothly collapses the navigation to an
icon-only rail and expands it again. Labels remain available to assistive technology and
as native tooltips while the rail is collapsed.

Choose a consistent icon scale with `icon-size`. Add `divided` when the navigation needs
subtle separators between its items.

```html
<loomi-side-nav label="Project" collapsible icon-size="medium" divided>
  <loomi-side-nav-item icon="home" label="Overview" href="/overview"></loomi-side-nav-item>
  <loomi-side-nav-item icon="users" label="Team" href="/team"></loomi-side-nav-item>
  <loomi-side-nav-item icon="cog-6-tooth" label="Settings" href="/settings"></loomi-side-nav-item>
</loomi-side-nav>
```

Use `collapse-mode="hidden"` only when the toggle should hide the whole navigation instead
of leaving its icons visible.

## Brand, groups, badges and footer

```html
<loomi-side-nav label="Main" label-visible="false">
  <img slot="header" src="/logo.svg" alt="Acme" height="24" />

  <loomi-side-nav-item icon="home" label="Home" href="/"></loomi-side-nav-item>
  <loomi-side-nav-group label="Work">
    <loomi-side-nav-item icon="inbox" label="Orders" href="/orders" badge="12"></loomi-side-nav-item>
    <loomi-side-nav-item icon="users" label="Team" href="/team">
      <loomi-tag slot="badge" label="New"></loomi-tag>
      Team
    </loomi-side-nav-item>
  </loomi-side-nav-group>

  <div slot="footer">340 credits left</div>
</loomi-side-nav>
```

`label` always names the navigation for screen readers. The `header` slot replaces it as the
visible heading; `label-visible="false"` hides it without a replacement. In the icon rail the
header is hidden, group headings become a line, and badges become a dot.

## Row height and spacing

Set `--loomi-side-nav-item-height` and `--loomi-side-nav-gap` to fit more items on a short
screen. Both work on the side nav or any element around it, and inside a media query:

```css
@media (max-height: 900px) {
  loomi-side-nav {
    --loomi-side-nav-item-height: 2.25rem;
    --loomi-side-nav-gap: 0.125rem;
  }
}
```

An item still grows if its content is taller than the height you set.

## Small screens

`mobile="drawer"` replaces the sidebar with a menu button below `mobile-below` (`768px` by
default). The button opens the full navigation in a drawer, whatever the sidebar's `state`.

```html
<loomi-side-nav label="Main" mobile="drawer" mobile-below="48rem">…</loomi-side-nav>
```

Following a link, pressing <kbd>Esc</kbd> or pressing outside closes the drawer. To use your
own button, hide the built-in one with `::part(open-button)` and call `openDrawer()`.

## Accessibility

loomi-side-nav renders a `<nav>` named by `label`. The mobile drawer is a modal `<dialog>`: focus
stays inside it and returns to the menu button. Items render as links when
`href` is present and buttons otherwise. Active links set `aria-current="page"`.

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

The component owns its width and animates it, so parent layouts can place it beside
content with flex or grid. Set `--loomi-side-nav-width` and
`--loomi-side-nav-icon-width` when the layout needs custom rails.

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Dark mode

loomi-side-nav uses Loomi semantic surface, border, text, and hover tokens, so it follows
the active theme.

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

### `<loomi-side-nav>`

| Attribute       | Default      | Description                                                                                                                                            |
| --------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `state`         | `expanded`   | `expanded`, `icons`, or `hidden`.                                                                                                                      |
| `collapse-mode` | `icons`      | Toggle target when expanded: `icons` or `hidden`.                                                                                                      |
| `label`         | `Navigation` | Names the navigation, and heads it unless hidden.                                                                                                      |
| `collapsible`   | `false`      | Shows the top-right control that collapses the navigation.                                                                                             |
| `icon-size`     | `regular`    | Item icon size. `small` \| `regular` \| `medium` \| `big`. See [Sizing](https://github.com/loomidev/loomiui/blob/main/packages/core/README.md#sizing). |
| `divided`       | `false`      | Adds a subtle divider between navigation items.                                                                                                        |
| `label-visible` | `true`       | Whether `label` is shown as a heading.                                                                                                                 |
| `mobile`        | _(blank)_    | `drawer` uses a menu button and drawer on small screens.                                                                                               |
| `mobile-below`  | `768px`      | Screen width below which `mobile` applies, in `px`, `em` or `rem`.                                                                                     |
| `locale`        | _(blank)_    | Locale for the built-in text.                                                                                                                          |

### `<loomi-side-nav-item>`

| Attribute | Default   | Description                                                   |
| --------- | --------- | ------------------------------------------------------------- |
| `href`    | _(blank)_ | Renders the item as a link. Without it, the item is a button. |
| `icon`    | _(blank)_ | Built-in Loomi icon name.                                     |
| `label`   | _(blank)_ | Item text. Also used as fallback slot content.                |
| `badge`   | _(blank)_ | Short count or tag at the end of the item.                    |
| `active`  | `false`   | Marks the item as the current page.                           |

### `<loomi-side-nav-group>`

| Attribute | Default   | Description          |
| --------- | --------- | -------------------- |
| `label`   | _(blank)_ | The section heading. |

## Slots

| Element                  | Slot        | Description                                       |
| ------------------------ | ----------- | ------------------------------------------------- |
| `<loomi-side-nav>`       | _(default)_ | Items and groups.                                 |
| `<loomi-side-nav>`       | `header`    | Logo or brand, in place of the visible label.     |
| `<loomi-side-nav>`       | `footer`    | Pinned below the items.                           |
| `<loomi-side-nav-group>` | _(default)_ | Items.                                            |
| `<loomi-side-nav-item>`  | _(default)_ | Item text, in place of `label`.                   |
| `<loomi-side-nav-item>`  | `badge`     | Custom content in place of the `badge` attribute. |

## Events

| Event         | Description                   |
| ------------- | ----------------------------- |
| `loomi-open`  | The mobile drawer opened.     |
| `loomi-close` | The mobile drawer is closing. |

## Methods

| Method          | Description                                             |
| --------------- | ------------------------------------------------------- |
| `expand()`      | Shows the full navigation.                              |
| `collapse()`    | Moves to the configured `collapse-mode`.                |
| `hideNav()`     | Hides the navigation completely.                        |
| `showIcons()`   | Shows the icon-only rail.                               |
| `openDrawer()`  | Opens the mobile drawer. Does nothing on wider screens. |
| `closeDrawer()` | Closes the mobile drawer.                               |
| `toggle()`      | Switches between `expanded` and `collapse-mode`.        |

## CSS custom properties

| Property                       | Default   | Description                                          |
| ------------------------------ | --------- | ---------------------------------------------------- |
| `--loomi-side-nav-item-height` | `2.5rem`  | Minimum height of each item.                         |
| `--loomi-side-nav-gap`         | `0.25rem` | Space between items, including items inside a group. |
| `--loomi-side-nav-width`       | `16rem`   | Width of the expanded sidebar.                       |
| `--loomi-side-nav-icon-width`  | `4rem`    | Width of the icon-only rail.                         |

<!-- bundle-size:start -->

## Bundle size

About **7.3 KB** minified and gzipped, including its styles and the shared `@loomidev/core` and `@loomidev/theme` code, and excluding `lit`. Icons load one at a time, on first use, and aren't included. Importing `@loomidev/icons/all` to load every Heroicon up front makes it 80.3 KB. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/core`
- `@loomidev/icons`
