---
"@loomidev/core": major
---

1.0 API cleanup (breaking):

- Component-specific events are now `loomi-*`: `loomi-modal` fires `loomi-open`, `loomi-close`, `loomi-ok`, `loomi-cancel`; `loomi-drawer`, `loomi-fab` and `loomi-floating-panel` fire `loomi-open`/`loomi-close`; `loomi-alert` and `loomi-tag` fire `loomi-close`; `loomi-empty-state` fires `loomi-action`. Native-style events (`input`, `change`, `click`, media events) are unchanged.
- Removed the snake_case attribute aliases from `loomi-table`, `loomi-pagination` and `loomi-calendar` (`page_size`, `show_total`, `show_weekends`, …). Use the kebab-case attributes.
- `loomi-table`: `groupby` is now `group-by`, and `onclick` is now `empty-action`.
- `loomi-video`: the `crossOrigin` attribute is now `crossorigin`, matching `<video>`.
- Internal state no longer appears as attributes in `custom-elements.json`, the React wrappers or the MCP docs.
- One meaning per attribute name:
  - `loomi-bottom-nav`: `active` is now `value` (the active item's value). `active` on `loomi-bottom-nav-item` is unchanged.
  - `loomi-progress-step`: the `error` boolean is now `invalid` (`state="error"` still works).
  - `loomi-otp`: `separator` is now `show-separator`; `mask` is removed (use `hide-digits`).
  - `loomi-table`: `divider` is now `divider-style`.
  - `loomi-sortable`: `animation` is now `animation-duration`.
  - `loomi-tag`: `icon-position` takes `left`/`right` (was `prefix`/`suffix`), and `can-close` is now `show-close-icon`.
  - `loomi-timepicker`: `format` is now `hour-format`.
- Every boolean attribute now accepts `="false"` (and `"0"`) to switch it off. Before, about 30 attributes such as `show-dot`, `has-shadow` on `loomi-contact-card` and `hide-after-click` treated `="false"` as on. The converter is exported from `@loomidev/core` as `booleanAttribute`.
- `custom-elements.json` now documents 114 `--loomi-*` CSS custom properties and the missing slots on `loomi-side-nav`, `loomi-side-nav-item` and `loomi-chat-message`. Attributes that had no declared type now have one, so the React types are no longer `any`.
