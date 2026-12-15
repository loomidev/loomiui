---
"@loomidev/core": patch
"@loomidev/ssr": patch
"@loomidev/button": patch
---

A value a script changes after a server-rendered component loads, but before it hydrates, is now shown with Lit's own hydration support too, not only with `@loomidev/ssr/hydrate`. The component renders afresh in that case instead of keeping the server's HTML. `@loomidev/ssr/hydrate` is now the same as Lit's import.
