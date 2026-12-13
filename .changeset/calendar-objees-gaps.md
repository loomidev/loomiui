---
"@loomidev/calendar": minor
---

`loomi-calendar` fixes for gaps found building Objees:

- Month-view drag drops on the cell under the pointer, so events can move to another week or to a previous/next-month day shown in the grid.
- Drag and resize only emit `loomi-event-change` after the pointer moves more than 4px and the time actually changes. A plain click no longer emits a change, and the click that ends a drag no longer emits `loomi-event-click`.
- The toolbar wraps onto two rows below 560px of the calendar's own width, and exposes `toolbar`, `toolbar-start`, `toolbar-end` and `title` parts. Month-view pills hide the start time at that width.
- New `compact-view` attribute: the view to open in when the calendar is narrow, unless `view` was set.
