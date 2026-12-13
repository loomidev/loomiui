---
"@loomidev/datepicker": minor
"@loomidev/notification": minor
"@loomidev/progress": minor
"@loomidev/slider": minor
"@loomidev/data-grid": minor
---

API additions from the Famakat gap report:

- `loomi-datepicker`: a `value` attribute sets the initial date, like `<input value>`. `selected-value` still works but is deprecated.
- `showLoomiNotification()` also accepts an options object: `showLoomiNotification({ title, message, type, dismissIn, name })`.
- `loomi-progress-steps`: `interactive` (still default `true`) only applies when a step has content, so a plain status stepper is no longer clickable and has no empty panel.
- `loomi-slider`: new `label`, `accessible-label`, `value-prefix`, `value-suffix` and `max-label`. The formatted value is also the handles' `aria-valuetext`.
- `loomi-data-grid`: `rowHref` makes each row a real link; `loomi-row-action` now carries `source` (`pointer` or `keyboard`) and `href`, and is cancelable; new `row`, `cell` and `row-link` parts; links in cells use `--loomi-data-grid-link-color`.
