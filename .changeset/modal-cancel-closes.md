---
"@loomidev/modal": patch
---

Cancel now closes a modal that has `close-after-action="false"`. The setting only keeps the modal open after OK, so you no longer need a `loomi-cancel` handler just to close it.
