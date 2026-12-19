# Accessibility

This page says what LoomiUI checks on every change, what each component documents, and
what has not been verified yet. For the design rules behind the components, see
[Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## What is checked automatically

These run in CI. A failure blocks the change.

- **axe on every element.** All 110 custom elements are rendered with realistic markup and
  checked with [axe-core](https://github.com/dequelabs/axe-core) using its default rule
  set, colour contrast included. The fixtures live in
  [`packages/components/test/component-cases.js`](packages/components/test/component-cases.js)
  and the sweep in [`packages/components/test/a11y.test.ts`](packages/components/test/a11y.test.ts).
- **No component can skip the sweep.** `pnpm check:a11y-coverage` fails when a custom
  element is missing from the fixture list.
- **Three browser engines.** Release pull requests and `main` run the test suite in
  Chromium, Firefox and WebKit. Pull requests into `development` run Chromium only.
- **Contrast in both themes.** The theme's text tokens are tuned to clear WCAG AA against
  both the light and the dark surface, so a contrast failure in the sweep means a token
  regressed.
- **Keyboard behaviour.** Components with their own keyboard model (menus, listboxes, tabs,
  pickers, the command palette and others) have tests that drive them with key presses:
  arrow keys, Home and End, Enter, Space and Escape, and focus moving where it should.
- **Touch sizing.** A library-wide test checks that text inputs use at least 16px text on
  touch screens, so iOS Safari does not zoom the page on focus.

## What each component documents

Each component's README has an **Accessibility** section, and the pages on
[loomiui.com](https://loomiui.com) repeat it. It lists the keys the component supports,
how it manages focus, the roles it uses, and anything you must supply yourself, such as a
label for an icon-only button.

Library-wide behaviour:

- Interactive controls show a visible `:focus-visible` ring.
- Modals, and drawers with a backdrop, keep Tab inside while open and return focus to what
  opened them.
- Entrance and loading animations stop when the user asks for reduced motion.
- Form controls take part in native forms and keep native labels, disabled states and
  validation.

## What has not been verified yet

Automated checks find missing names, roles and contrast problems. They cannot tell you
whether a screen reader announces a component in a way that makes sense.

- **Screen readers.** Manual testing with VoiceOver, NVDA, JAWS or TalkBack is not recorded
  here yet.
- **Whole-page flows.** Components are tested one at a time. Labels, headings, error text
  and the order of a full form are up to your application.
- **Windows High Contrast Mode** (forced colours) has not been checked component by
  component.

If something doesn't work with your assistive technology, please
[open an issue](https://github.com/loomidev/loomiui/issues) with the component, the
browser and the screen reader or tool you used.
