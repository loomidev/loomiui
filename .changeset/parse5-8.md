---
"@loomidev/ssr": patch
---

Server rendering now uses parse5 8.1.1, which fixes a denial-of-service bug in how earlier versions read malformed text.
