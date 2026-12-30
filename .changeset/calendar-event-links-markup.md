---
"@loomidev/calendar": minor
---

Events can have an `icon`, an `href`, and `done` and `late` looks. Events can come from markup, as a JSON `events` attribute or a JSON script child, and `parseCalendarEvents()` is exported. A read-only calendar no longer downloads its editing dialogs and fields; `loadCalendarEditors()` loads them ahead of time.
