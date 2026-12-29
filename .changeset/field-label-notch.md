---
"@loomidev/core": minor
"@loomidev/autocomplete": patch
"@loomidev/countries": patch
"@loomidev/datepicker": patch
"@loomidev/input": patch
"@loomidev/number": patch
"@loomidev/password": patch
"@loomidev/select": patch
"@loomidev/tag-input": patch
"@loomidev/text-editor": patch
"@loomidev/textarea": patch
"@loomidev/timepicker": patch
"@loomidev/timezonepicker": patch
---

Fields: a label that floats onto the top border now sits in a gap cut out of the border, instead of painting a background to hide it. Fields look right on any background (a card, a tinted panel, dark mode or an image), where before the label showed as a box whenever its colour differed from what was behind the field. Core exports the `LoomiNotchController` behind it.

Countries: in phone mode the label now floats whenever a dial code is shown or a number is filled in, so it no longer sits over the dial code.
