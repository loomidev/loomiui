---
"@loomidev/avatar": patch
"@loomidev/calendar": patch
"@loomidev/chat": patch
"@loomidev/drawer": patch
"@loomidev/fab": patch
"@loomidev/floating-panel": patch
"@loomidev/icons": patch
"@loomidev/lightbox": patch
"@loomidev/modal": patch
"@loomidev/notification": patch
"@loomidev/photo-gallery": patch
"@loomidev/ssr": minor
"@loomidev/table": patch
"@loomidev/video": patch
---

Icons that components draw themselves, such as the close button in `<loomi-drawer>` and `<loomi-modal>`, are now built in: they show on first paint, in server-rendered HTML and with `@loomidev/icons/manual`. The manual entry logs each missing icon name once.

`@loomidev/ssr/hydrate` replaces `@lit-labs/ssr-client/lit-element-hydrate-support.js`. With it, a value a script changes between a component loading and hydrating is shown, not just sent with the form.
