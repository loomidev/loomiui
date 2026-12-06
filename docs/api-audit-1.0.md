# 1.0 API audit

> **Status:** items 1–4 and 6–10 are done (PR #216). Item 5 is done except `loomi-slider`'s
> numeric `selected`, which stays because `value` is already the native-style string accessor
> (`"40"` or `"20 - 80"`). Item 6 went with documenting `="false"` and making every boolean
> attribute honour it. In item 10, `error`/`invalid` turned out not to be synonyms (message
> string vs. boolean state), so both stay and the README documents the pair.

Source: every `packages/*/custom-elements.json` (107 elements, 1,242 attributes, 171 events,
77 parts, 89 slots, 7 CSS properties). Regenerate the raw inventory with the scripts noted at
the bottom. Items are ordered by how much they'd hurt to change after 1.0.

## Must decide before 1.0 (breaking to fix later)

### 1. Event naming is split in two

65 events use plain names, the rest use `loomi-*`:

- Plain: `input`/`change` on every form control (fine: these mirror native controls and
  should stay), but also `open`, `close`, `ok`, `cancel` (modal, drawer, fab, floating-panel,
  alert, tag), `action` (empty-state), `click` (button), `play`/`pause` (video).
- Prefixed: `loomi-open`, `loomi-close`, `loomi-change`, `loomi-action`, and ~100 more.

So `loomi-modal` fires `close` while other overlays fire `loomi-close`. `docs/architecture.md`
still shows unprefixed examples (`selection-change`), contradicting the `loomi-*` convention.

**Proposal:** keep native-mirroring names (`input`, `change`, `click`, media events);
everything component-specific becomes `loomi-*`. Rename `open`/`close`/`ok`/`cancel`/`action`
accordingly and fix the architecture doc.

### 2. snake_case attribute aliases (table, pagination, calendar)

`loomi-table` has 26 snake_case duplicates (`page_size`, `show_total`, `has_shadow`, …),
`loomi-pagination` 5, `loomi-calendar` `show_weekends`. They're BladewindUI-compat aliases
of kebab-case attributes. After 1.0 they're permanent API.

**Proposal:** drop them (or keep only behind a documented "BladewindUI migration" note and
mark deprecated so they can go in 2.0).

### 3. `onclick` attribute on `loomi-table`

`@property({ attribute: "onclick" })` reuses the global inline-handler attribute: setting it
also makes the browser compile and run the string as a click handler on the table.

**Proposal:** rename to `empty-action` (it feeds `loomi-empty-action`).

### 4. Internal state leaking into the manifest

`loomi-calendar` (`_dragState`, `_eventDraft`, `selectedEventId`, …8 more),
`loomi-command-palette` (`_activeIndex`), `loomi-data-grid` (`_activeCell`, `_resizingKey`)
declare `{ state: true }` in `static properties`, and cem records them as attributes. Also
`loomi-progress-step: contentHidden`, `loomi-video: crossOrigin` are camelCase attributes.

**Proposal:** switch to `@state()` (or `/** @internal */`) so they leave the manifest, React
wrappers and MCP docs; make the two camelCase ones kebab (`content-hidden`, `crossorigin` to
match native `<video>`).

### 5. Same attribute name, different meaning/type

The ones likely to confuse users:

| attribute       | variations                                       |
| --------------- | ------------------------------------------------ |
| `error`         | boolean on some fields, message string on others |
| `active`        | boolean vs string                                |
| `selected`      | boolean vs index number                          |
| `separator`     | boolean vs enum                                  |
| `mask`          | boolean vs pattern string                        |
| `compact`       | boolean vs enum                                  |
| `divider`       | boolean vs `"regular" \| "thin"`                 |
| `animation`     | enum vs number                                   |
| `icon-position` | `left/right` vs `prefix/suffix`                  |
| `format`        | date format vs `"12"/"24"`                       |

**Proposal:** pick one meaning per name (e.g. `error` boolean + `error-message` string,
`icon-position: left|right` everywhere); rename the outliers.

### 6. Boolean attributes that default to `true` (98)

`has-shadow`, `show-focus-ring`, `prevent-scroll`, `backdrop`, `show-close-icon`, etc. HTML
boolean attributes can't be switched off by omission, so users must write `="false"`, which
only works because of the custom `booleanConverter`. That's a permanent quirk once 1.0 ships.

**Proposal:** either document `attr="false"` as the official pattern (cheapest, already works)
or invert the worst offenders to `no-*` / `hide-*`. Recommend documenting, and making new
attributes default-false.

## Should fix before 1.0 (non-breaking but visible)

7. **CSS custom properties are undocumented.** Only 7 are in the manifest, though the theme
   exposes many `--loomi-*` tokens. Add `@cssprop` JSDoc so they show in docs, React types and
   MCP. Decide which tokens are public API.
8. **15 elements document no events, slots or parts** (arc-meter, bell, chart, spinner,
   skeleton, side-nav, qrcode, …). Confirm that's true, or add the JSDoc.
9. **39 attributes have no type** in the manifest (mostly `placeholder`, `*-label`,
   `empty-*`). Add explicit types so React types aren't `any`.
10. **Synonyms:** close buttons are `show-close-icon` ×4 and `can-close` ×1; validation is
    `error` ×24 and `invalid` ×15. Converge on one each.

## Out of scope / looked fine

- All tags are `loomi-*`; all documented CSS properties are `--loomi-*`; no camelCase event
  names.
- `variant`/`type`/`placement`/`radius` differ in values per component, which is expected
  (each is a component-specific enum).

## Regenerating

The inventory was produced from the manifests by a throwaway script (load each
`custom-elements.json`, collect attributes/events/parts/slots/cssProperties per tag, then run
the checks above). Run `pnpm cem` first so manifests are current.
