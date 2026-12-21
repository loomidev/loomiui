---
"@loomidev/react": patch
---

React components now show their children. Anything other than plain text was dropped, so a `<Modal>` with a form in it, or a `<Dropmenu>` with items, came out empty. Options that are on by default can also be turned off: `<Modal showActionButtons={false}>` used to do nothing. A page can also change around an open modal, drawer or lightbox, or remove it, without crashing.
