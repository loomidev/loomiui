---
"@loomidev/core": patch
"@loomidev/theme": minor
"@loomidev/tag": patch
"@loomidev/table": patch
"@loomidev/data-grid": patch
"@loomidev/autocomplete": patch
---

Faint tags are readable in dark mode. Their light tint and dark text stayed the same on a dark page; they now use a dark tint with light text. Chips in tag inputs, icon badges and checkcards that use the same soft colours change the same way. Light mode is unchanged.

New `--loomi-page-*` tokens for your own page CSS: `--loomi-page-text`, `--loomi-page-text-secondary`, `--loomi-page-text-muted`, `--loomi-page-text-faint`, `--loomi-page-surface`, `--loomi-page-surface-muted`, `--loomi-page-border` and `--loomi-page-border-subtle`. Unlike raw ramp steps such as `--loomi-gray-600`, they switch with dark mode. They are in the theme's `defaults.css`, which page CSS already imports to use the ramp steps.

The theme, core, table, data grid and autocomplete READMEs now cover the page tokens, `collectTabbable`, keyboard sorting, the CSV formula guard and `required`.
