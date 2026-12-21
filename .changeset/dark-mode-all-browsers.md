---
"@loomidev/theme": patch
"@loomidev/core": patch
---

Dark mode now works in Safari and Firefox. Components used to switch their dark colours with `:host-context(.dark)`, which only Chromium supports, so on a dark page in those browsers inputs, selects, buttons and other surfaces stayed white. Core now adds the dark values to the page once, and every component, including ones nested inside other components, picks them up in all browsers. A section with its own `--loomi-primary-*` colours keeps them in dark mode too.
