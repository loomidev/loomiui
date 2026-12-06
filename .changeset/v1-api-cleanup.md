---
"@loomidev/core": major
---

1.0 API cleanup (breaking):

- Component-specific events are now `loomi-*`: `loomi-modal` fires `loomi-open`, `loomi-close`, `loomi-ok`, `loomi-cancel`; `loomi-drawer`, `loomi-fab` and `loomi-floating-panel` fire `loomi-open`/`loomi-close`; `loomi-alert` and `loomi-tag` fire `loomi-close`; `loomi-empty-state` fires `loomi-action`. Native-style events (`input`, `change`, `click`, media events) are unchanged.
- Removed the snake_case attribute aliases from `loomi-table`, `loomi-pagination` and `loomi-calendar` (`page_size`, `show_total`, `show_weekends`, …). Use the kebab-case attributes.
- `loomi-table`: `groupby` is now `group-by`, and `onclick` is now `empty-action`.
- `loomi-video`: the `crossOrigin` attribute is now `crossorigin`, matching `<video>`.
- Internal state no longer appears as attributes in `custom-elements.json`, the React wrappers or the MCP docs.
