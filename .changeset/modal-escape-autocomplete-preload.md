---
"@loomidev/modal": minor
"@loomidev/autocomplete": minor
"@loomidev/theme-switcher": minor
"@loomidev/core": patch
"@loomidev/drawer": patch
"@loomidev/select": patch
"@loomidev/countries": patch
"@loomidev/timezonepicker": patch
"@loomidev/password": patch
"@loomidev/tag-input": patch
"@loomidev/date-range-picker": patch
"@loomidev/popover": patch
"@loomidev/checkcards": patch
---

Escape closes one layer at a time. With a select, autocomplete or other popup open inside a modal or drawer, Escape now closes just that popup and leaves the modal open. Fields mark the Escape they use (`preventDefault()`), and modals and drawers ignore an Escape that is already marked.

Modal: `open` in the markup opens the modal as soon as it loads, the same way `show()` does. A new `form` attribute names a form by id: OK checks that form is valid, keeps the modal open while it isn't, then submits it.

Autocomplete: options can be written as `<option>` children (with `data-description` and `data-image`), and the list follows changes to them. A new `strict` attribute only accepts an option from the list. The README now documents `name` and what is submitted: the picked option's value, or the typed text.

Theme switcher: a new `preload.js` classic script applies the saved theme before first paint, so dark pages no longer flash light. The same code is exported as `themePreloadScript`, and the storage key and values are documented, with the key exported as `LOOMI_THEME_STORAGE_KEY`.

Checkcards: the README shows how to lay cards out in a grid.
