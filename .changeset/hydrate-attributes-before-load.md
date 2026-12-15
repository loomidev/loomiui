---
"@loomidev/core": patch
---

Server-rendered components now show attributes the page changed before their code loaded (an inline script setting `selected-value`, say). Lit's hydration used to keep the server's HTML for the old value.
