---
"@loomidev/core": minor
"@loomidev/tag": minor
"@loomidev/countries": minor
"@loomidev/autocomplete": minor
"@loomidev/checkbox": minor
"@loomidev/checkcards": minor
"@loomidev/colorpicker": minor
"@loomidev/datepicker": minor
"@loomidev/emoji-picker": minor
"@loomidev/filepicker": minor
"@loomidev/input": minor
"@loomidev/number": minor
"@loomidev/otp": minor
"@loomidev/password": minor
"@loomidev/radio": minor
"@loomidev/rating": minor
"@loomidev/select": minor
"@loomidev/slider": minor
"@loomidev/tag-input": minor
"@loomidev/text-editor": minor
"@loomidev/textarea": minor
"@loomidev/timepicker": minor
"@loomidev/timezonepicker": minor
"@loomidev/toggle": minor
---

Form controls: a value set from script is sent with the form straight away, as with a native field. Before, `new FormData(form)` or a submit on the next line still sent the old value until the control had rendered, and `<loomi-tags>` ignored a `selected-value` set after it loaded. As with native fields, a script set fires no `input` or `change` event.

Every form control has a read-only `formValue`: exactly what it sends with its form, as a string, an array when it sends several entries, or `null` when it sends nothing. Core exports the helpers behind it, `attachFormInternals`, `readFormValue` and `submitValueOnSet`.

Tags: `single` makes a group a radio-style choice of one tag that submits one value, with arrow-key navigation. Choosable tags can now be reached with Tab and toggled with Space or Enter, and screen readers hear them as checkboxes or radios. `<loomi-tags>` gains `value` and `values`. A tag with `href` is a real link, `current` marks the current page (`aria-current="page"`), and `scrollable` keeps a row of tags on one line that scrolls sideways with the current tag in view.

Countries: phone mode submits the number in E.164 form (`+233244123456`), without formatting or a leading trunk `0`. Typing or pasting a number with its country code picks that country, and so does setting `value` to an E.164 number. A bare `+44` number now resolves to the United Kingdom rather than Guernsey.
