---
"@loomidev/core": patch
---

Server-rendered components now show a value changed before they hydrate in production builds too. The earlier fix only worked with Lit's development build, so in production a `<loomi-select>` could submit the new value while still showing the old one.
