---
"@loomidev/accordion": patch
"@loomidev/avatar": patch
"@loomidev/button": patch
"@loomidev/checkbox": patch
"@loomidev/core": patch
"@loomidev/countries": patch
"@loomidev/creditcard": patch
"@loomidev/dropmenu": patch
"@loomidev/filepicker": patch
"@loomidev/input": patch
"@loomidev/listview": patch
"@loomidev/number": patch
"@loomidev/password": patch
"@loomidev/profile-menu": patch
"@loomidev/radio": patch
"@loomidev/select": patch
"@loomidev/table": patch
"@loomidev/text-editor": patch
"@loomidev/textarea": patch
"@loomidev/timezonepicker": patch
---

On/off attributes set to `"false"` now look switched off as well: `block` on `<loomi-button>`, `no-clearing` on the form fields, `transparent` on `<loomi-table>`, `<loomi-profile-menu>`, `<loomi-filepicker>` and `<loomi-listview>`, `no-padding` on the accordion, `as-flex` on list items and `stacked` on avatars. A `<loomi-dropmenu-item radio="false">` is no longer unchecked along with the radio items in its group.

Changing an on/off attribute to `"false"` after the page has loaded now switches off its styles too, on every component. For example, `<loomi-side-nav-item active="false">` no longer stays highlighted.
