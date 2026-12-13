---
"@loomidev/core": patch
"@loomidev/data-grid": minor
"@loomidev/tab": patch
"@loomidev/statistic": patch
"@loomidev/checkbox": patch
"@loomidev/radio": patch
"@loomidev/toggle": patch
"@loomidev/theme": patch
"@loomidev/emoji-picker": patch
"@loomidev/timer": patch
"@loomidev/icons": minor
---

Fixes for gaps found building Famakat:

- `loomi-data-grid`: the rows-per-page select now shows the actual `page-size`; new `page-size-options` attribute (comma-separated); footer text is translatable (`dataGrid.previous`, `next`, `pageOf`, `rowCount`, `pageSizeOption`).
- `loomi-tabs`: changing a tab's `active`, `label`, `icon`, `disabled` or `url` after first render now updates the heading bar, so frameworks can patch tabs in place.
- `loomi-statistic`: no longer renders twice on first update.
- `loomi-checkbox`, `loomi-radio`, `loomi-toggle`: the error message sits under the control instead of beside a long label.
- Theme: `--loomi-font-sans` set on `:root` now reaches every component.
- `@loomidev/icons`: under the `node` export condition (SSR), every Heroicon is registered up front, so named icons appear in server-rendered HTML.
