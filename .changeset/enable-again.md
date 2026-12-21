---
"@loomidev/core": patch
---

Fix controls that stayed disabled after `disabled` was set back to `false`. A button disabled while a form was being sent, for example, couldn't be pressed again. This affected buttons and every form control when `disabled` is set as a property, which is how React, Vue and Angular set it.
