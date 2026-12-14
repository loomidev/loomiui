---
"@loomidev/context-menu": minor
"@loomidev/dropmenu": minor
"@loomidev/profile-menu": minor
"@loomidev/progress": minor
"@loomidev/progress-steps": minor
"@loomidev/table": minor
---

`<loomi-progress-steps>` accepts `orientation="auto"`, which stacks the steps when their container is too narrow for them side by side, uses less padding at `size="small"`, and adds `--loomi-progress-step-padding` and `--loomi-progress-step-panel-padding`. CSS in `<loomi-table>`'s `<template slot="styles">` now always wins over the table's own styles. `<loomi-profile-menu>`, `<loomi-dropmenu>` and `<loomi-context-menu>` no longer draw lines between items when `divided` is off or `"false"`.
