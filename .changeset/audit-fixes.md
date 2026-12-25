---
"@loomidev/datepicker": patch
"@loomidev/autocomplete": patch
"@loomidev/resizable": patch
"@loomidev/floating-panel": patch
"@loomidev/data-grid": patch
"@loomidev/lightbox": patch
"@loomidev/core": patch
"@loomidev/modal": patch
"@loomidev/drawer": patch
"@loomidev/select": patch
"@loomidev/countries": patch
"@loomidev/timezonepicker": patch
"@loomidev/calendar": patch
"@loomidev/table": patch
"@loomidev/video": patch
---

A `required` datepicker or autocomplete now stops its form from being submitted while it's empty, as other form controls already did. The datepicker shows the invalid state once you close it without choosing a date, or when the form is checked.

Remembering layouts no longer fails in a sandboxed iframe, where the browser blocks storage. This affected resizable panels and floating panels with `auto-save-id`, and the data grid's `statePersistenceModule`. They now work there without remembering anything.

Calling `show()` twice on a lightbox image no longer leaves the page unable to scroll after it closes.

Tab now moves between Loomi form controls inside a modal or drawer. Before, pressing Tab in a `loomi-input` jumped back to the first control. Core exports the `collectTabbable` helper the two now share.

In a searchable select, countries or timezone picker, Space types a space in the search box instead of choosing the highlighted option.

Calendar fixes:
- Next and previous month from the 29th, 30th or 31st no longer skip a month (January 31 now goes to February 28).
- The view shortcuts (D, W, M, A, R, T and the arrow keys) no longer fire with Ctrl, Cmd or Alt held, so browser shortcuts such as Cmd+R work again.
- Dragging an event in the resource view moves it again.
- Editing an event keeps each existing guest's reply and avatar instead of resetting everyone to "awaiting".

In a table whose rows have no `id`, the checked rows stay the same after sorting. Before, `selectedRows` could return a different row. Sortable headers can now be reached with Tab, sorted with Enter or Space, and report their order to screen readers with `aria-sort`.

A video moved to another place in the page keeps its source and working controls. Before, it went blank and stopped responding.

The data grid's CSV export now puts a `'` in front of cells starting with `=`, `+`, `-` or `@`, so a spreadsheet opening the file shows them as text instead of running them as formulas. Plain numbers such as `-5` are unchanged.
