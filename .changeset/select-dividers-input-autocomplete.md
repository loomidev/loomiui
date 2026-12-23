---
"@loomidev/select": minor
"@loomidev/input": minor
---

Select options can be split into groups with a line: a `data` row with `divider: true`, or an `<hr>` among manual options. A row with `disabled: true`, or an `<option disabled>`, is shown but can't be chosen. The keyboard skips both.

`loomi-input` takes `autocomplete` and passes it to its inner `<input>`, so `autocomplete="off"` stops browsers offering saved values such as bank cards in a name field.
