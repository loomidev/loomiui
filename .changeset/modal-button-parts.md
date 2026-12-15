---
"@loomidev/modal": patch
---

The modal's footer buttons are now exposed as the `ok-button` and `cancel-button` parts, so `loomi-modal::part(ok-button)` can style or theme them on their own. The README also explains that button variables set on `:root` reach the modal's buttons, and a rule on `loomi-button` doesn't.
