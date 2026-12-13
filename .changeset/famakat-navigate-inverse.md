---
"@loomidev/core": minor
"@loomidev/button": minor
"@loomidev/tab": patch
"@loomidev/pagination": patch
"@loomidev/command-palette": patch
---

- New library-wide `loomi-navigate` event. Every component that renders or follows a same-origin link fires it (bubbling, composed, cancelable, `detail: { href, originalEvent }`) before the browser navigates, so any client-side router can take over with one `document` listener. Modified clicks, `target="_blank"`, `download` and cross-origin links are left alone. `loomiNavigate(host, href)` in `@loomidev/core` does the same for navigation started from script.
- `loomi-button`: new `inverse` attribute for dark surfaces, tunable with `--loomi-button-inverse-fg`, `--loomi-button-inverse-on-fg` and `--loomi-button-inverse-hover`.
