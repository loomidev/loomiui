---
"@loomidev/table": minor
"@loomidev/modal": patch
"@loomidev/core": minor
"@loomidev/map": minor
---

- Table: `clickable` rows are focusable and fire `loomi-row-click` on Enter or Space. New `rowHref` links each row (cancelable through `loomi-row-click`, which now carries `href`).
- Modal: closes and is removed when the place it came from leaves the page while it's open, so it no longer sits over the next route with scrolling locked. `OverlayReparent` takes an `onOriginGone` callback for this.
- Map: tiles now cover the whole visible drawing, not just the viewBox. New `bounds`, `padding` and `max-tile-zoom`. Selectable regions are one tab stop, with arrow keys, Home and End between them.
