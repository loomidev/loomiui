# @loomidev/clipboard

`<loomi-clipboard>` wraps text or content and appends a copy icon button.
When clicked, it copies the wrapped text and briefly shows subtle copied feedback.

```bash
npm install @loomidev/clipboard lit
```

```js
import "@loomidev/clipboard";
```

## Basic Usage

```html
<loomi-clipboard>INV-2048</loomi-clipboard>
```

## Copy Wrapped Content

If the component wraps a `div`, it copies the text content of that `div`.

```html
<loomi-clipboard>
  <div>https://example.com/invite/team-alpha</div>
</loomi-clipboard>
```

## Explicit Value

Use `value` when the visible content differs from the clipboard value.

```html
<loomi-clipboard value="ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA...">
  <span>SSH key fingerprint copied from account settings</span>
</loomi-clipboard>
```

## The Whole Thing as a Button

`trigger="all"` turns the text and the icon into one button, at least 44px tall, so it's
easy to tap on a phone. Its accessible name is the text, so write it as the action.

```html
<loomi-clipboard trigger="all" value="https://example.com/r/8f2k">Copy the link</loomi-clipboard>
```

When the browser refuses to write to the clipboard, the component tries the older copy
command before it gives up. If both fail it shows `error-label`, announces it, and fires
`loomi-copy-error`.

## Accessibility

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Dark mode

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

| Attribute      | Default             | Description                                                                          |
| -------------- | ------------------- | ------------------------------------------------------------------------------------ |
| `value`        | _(blank)_           | Explicit clipboard value. Falls back to slotted text content.                        |
| `copy-label`   | `Copy to clipboard` | Accessible label before copy.                                                        |
| `copied-label` | `Copied`            | Feedback text and accessible label after copy.                                       |
| `error-label`  | `Couldn't copy`     | Feedback text, announced, when the browser refuses to copy.                          |
| `trigger`      | `icon`              | `icon`: only the icon button copies. `all`: the text and icon are one larger button. |
| `disabled`     | `false`             | Disables the copy button. _(boolean)_                                                |

## Slots

| Slot        | Description                          |
| ----------- | ------------------------------------ |
| _(default)_ | Content placed inside the component. |

## Events

| Event              | Detail             | Description                        |
| ------------------ | ------------------ | ---------------------------------- |
| `loomi-copied`     | `{ value }`        | The value was copied successfully. |
| `loomi-copy-error` | `{ value, error }` | Copying failed.                    |

```js
document.querySelector("loomi-clipboard").addEventListener("loomi-copied", (event) => {
  console.log(event.detail.value);
});
```

<!-- bundle-size:start -->

## Bundle size

About **5.8 KB** minified and gzipped, including its styles and the shared `@loomidev/core` and `@loomidev/theme` code, and excluding `lit`. Icons load one at a time, on first use, and aren't included. Importing `@loomidev/icons/all` to load every Heroicon up front makes it 79.0 KB. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/core`
- `@loomidev/icons`
