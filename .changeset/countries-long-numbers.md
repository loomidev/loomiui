---
"@loomidev/countries": patch
---

Phone mode no longer drops digits past a country's usual format, which cut off many mobile numbers such as Nigerian, German and UAE ones. Digits are kept up to the 15 E.164 allows. A `mask` now applies only to the country selected when it was set.
