# @loomidev/autocomplete

`<loomi-autocomplete>` is a text field with a suggestion panel. It follows the same
spacing, borders, focus ring, labels, and dark-mode tokens as `<loomi-input>` and
`<loomi-select>`.

```bash
npm install @loomidev/autocomplete lit
```

```js
import "@loomidev/autocomplete";
```

## Basic Usage

Assign suggestions as a JavaScript property, then listen for `loomi-select`.

```html
<loomi-autocomplete label="Assignee" placeholder="Search teammates"></loomi-autocomplete>

<script type="module">
  const field = document.querySelector("loomi-autocomplete");
  field.data = [
    { label: "Ada Lovelace", value: "ada", description: "Engineering", image: "/avatars/ada.jpg" },
    { label: "Grace Hopper", value: "grace", description: "Platform", image: "/avatars/grace.jpg" },
    { label: "Katherine Johnson", value: "katherine", description: "Analytics" },
  ];
  field.addEventListener("loomi-select", (event) => console.log(event.detail));
</script>
```

When an option is selected, the field displays the option `label` and optional `image`.
The component value remains the option `value`, and that value is what gets submitted
with a form.

Native `form.reset()` restores the initial submitted value and closes the suggestion
panel.

## Options in markup

Instead of setting `data`, you can write the options as `<option>` children, so a page
rendered on the server needs no script. `data-description` and `data-image` fill the
same slots as the `description` and `image` keys. Adding, removing or editing the
children updates the list. When `data` is set, it is used instead of the children.

```html
<loomi-autocomplete name="area" label="Area">
  <option value="East Legon">East Legon</option>
  <option value="Cantonments" data-description="2 homes">Cantonments</option>
</loomi-autocomplete>
```

## Forms

With a `name`, the field submits its value with the form. That is the picked option's
`value`, or the typed text when nothing is picked, so people can enter something new.
Add `strict` when only an option from the list will do: text that matches no option
then blocks the form from submitting and shows a message.

```html
<loomi-autocomplete name="assignee" label="Assignee" strict></loomi-autocomplete>
```

In `<loomi-autocomplete>` Enter picks the highlighted suggestion while the list is open. It submits the form only when no suggestion is highlighted.

Pressing Enter in the field submits its `<form>`, as it does in a native `<input>`. If
the form has a submit button (a native one or a `<loomi-button can-submit>`), Enter
activates the first one, and nothing happens if that button is disabled. With no submit
button, the form submits only when it has a single text-like field. Submitting this way
runs validation and fires `submit` once, the same as clicking the button. Enter that
confirms an IME composition doesn't submit. Add `no-implicit-submit` to turn it off.

```html
<form action="/login" method="post">
  <loomi-input name="email" type="email" required></loomi-input>
  <loomi-password name="password" required></loomi-password>
  <loomi-button can-submit>Sign in</loomi-button>
</form>
```

## Field appearance

Use `variant="minimal"` for a bottom-border-only field:

```html
<loomi-autocomplete variant="minimal" placeholder="Search people"></loomi-autocomplete>
```

Use `label-position="inside"` to keep a compact label inside the top of the field,
with the entered text displayed beneath it:

```html
<loomi-autocomplete label="Assignee" label-position="inside"></loomi-autocomplete>
```

Use `label-position="top"` for a plain label above the field, outside its border, as on
`<loomi-input>`. It names the field for assistive tech, and the `placeholder` shows as usual:

```html
<loomi-autocomplete label="Assignee" label-position="top"></loomi-autocomplete>
```

## Accessibility

The input announces itself as a list autocomplete, keeps keyboard navigation inside the
suggestion list, and emits a normal `change` event when a value is chosen. Users can
type freely, use Up/Down to move through suggestions, press Enter to select, and press
Escape to close the panel.

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

The field fills its container, truncates long option labels, and keeps descriptions on
one readable line so the panel remains compact in forms, modals, and narrow layouts.

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Highlight color

The option under the pointer, or reached with the arrow keys, is filled with the primary
color. Set `--loomi-option-hover-bg` and `--loomi-option-hover-fg` to change only these rows:

```css
loomi-autocomplete {
  --loomi-option-hover-bg: #f1f5f9;
  --loomi-option-hover-fg: #0f172a;
}
```

Set them on `:root` to change every select, menu and picker list together.

## Dark mode

The field, panel, borders, hover states, and focus ring use Loomi semantic tokens, so
they follow the app theme and `.dark` mode without custom overrides.

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Attributes

| Attribute            | Default       | Description                                                                                                                                                                                         |
| -------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`               | _(blank)_     | The name the value is submitted under with a form: the picked option's `value`, or the typed text when nothing is picked.                                                                           |
| `label`              | _(blank)_     | Floating label text.                                                                                                                                                                                |
| `label-position`     | `default`     | `default` keeps the floating label; `inside` keeps a compact label inside the top of the field; `top` renders the label above the field, outside its border.                                        |
| `placeholder`        | `Search...`   | Placeholder when no label is shown.                                                                                                                                                                 |
| `selected-value`     | _(blank)_     | Sets the submitted value; matching options display their label and image.                                                                                                                           |
| `size`               | `regular`     | `tiny` \| `small` \| `regular` \| `medium` \| `big`. See [Sizing](https://github.com/loomidev/loomiui/blob/main/packages/core/README.md#sizing).                                                    |
| `variant`            | `default`     | `default` \| `minimal` (bottom border only, no box)                                                                                                                                                 |
| `label-key`          | `label`       | Property name for option labels.                                                                                                                                                                    |
| `value-key`          | `value`       | Property name for submitted values.                                                                                                                                                                 |
| `description-key`    | `description` | Property name for helper text.                                                                                                                                                                      |
| `image-key`          | `image`       | Property name for optional option images.                                                                                                                                                           |
| `required`           | `false`       | Blocks submitting the form until a value is entered.                                                                                                                                                |
| `strict`             | `false`       | Only accept an option from the list. Typed text that matches none blocks submitting the form. _(boolean)_                                                                                           |
| `no-implicit-submit` | `false`       | Stops Enter in the field from submitting its form. _(boolean)_                                                                                                                                      |
| `disabled`           | `false`       | Disables input and selection.                                                                                                                                                                       |
| `error`              | _(blank)_     | An error supplied from outside (a server-side rejection). Shown below the control with `aria-invalid`, blocks submission with a `customError` validity, and clears when the user changes the value. |
| `readonly`           | `false`       | Prevents edits.                                                                                                                                                                                     |
| `show-focus-ring`    | `true`        | Set `show-focus-ring="false"` to hide the focus halo.                                                                                                                                               |
| `clearable`          | `true`        | Read-only - always on. Shows an × button once the field has a value; clicking it empties the field and reopens the panel.                                                                           |

## Events

| Event          | Detail                               |
| -------------- | ------------------------------------ |
| `loomi-select` | `{ item, value, label }`             |
| `input`        | Native input event.                  |
| `change`       | Native change event after selection. |

Setting `value` shows the matching item's label without firing events. Picking a suggestion fires `input` then `change`; typed free text commits with `change` when focus leaves the field. See the [value and events contract](https://github.com/loomidev/loomiui/blob/main/packages/core/README.md#value-and-events-contract).

<!-- bundle-size:start -->

## Bundle size

About **23.8 KB** minified and gzipped, including its styles and the shared `@loomidev/core` and `@loomidev/theme` code, and excluding `lit`. Icons load one at a time, on first use, and aren't included. Importing `@loomidev/icons/all` to load every Heroicon up front makes it 96.6 KB. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/core`
- `@loomidev/icons`
