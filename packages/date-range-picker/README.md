# Date Range Picker

`<loomi-date-range-picker>` - a reporting-friendly range control for dashboards, tables, exports, and billing views.

ISO date strings, presets, optional comparison ranges, apply/change events, and a responsive popover layout.

## Accessibility

- Preset and comparison controls are labelled.

For the library-wide baseline, see [Foundations - Accessibility](https://loomiui.com/foundations/#accessibility).

## Responsive behavior

For the shared container and viewport rules, see [Foundations - Responsive behavior](https://loomiui.com/foundations/#responsive-behavior).

## Dark mode

For theme activation, token overrides, and contrast guidance, see [Foundations - Dark mode](https://loomiui.com/foundations/#dark-mode).

## Installation

```sh
npm install @loomidev/date-range-picker
```

## Import

```js
import "@loomidev/date-range-picker";

```

````

## Basic Usage

```html
<loomi-date-range-picker label="Reporting period"></loomi-date-range-picker>
````

Set an initial range with attributes:

```html
<loomi-date-range-picker
  label="Last 30 days"
  start-date="2026-06-02"
  end-date="2026-07-01"
></loomi-date-range-picker>
```

## Comparison Mode

Enable `comparison` to show a second range for period-over-period reporting.

```html
<loomi-date-range-picker
  label="Revenue"
  comparison
  start-date="2026-06-02"
  end-date="2026-07-01"
  compare-start-date="2026-05-03"
  compare-end-date="2026-06-01"
></loomi-date-range-picker>
```

## Custom Presets

Presets are a JavaScript property for app-specific ranges.

```js
const picker = document.querySelector("loomi-date-range-picker");

picker.presets = [
  {
    id: "last-30-days",
    label: "Last 30 days",
    startDate: "2026-06-02",
    endDate: "2026-07-01",
    compareStartDate: "2026-05-03",
    compareEndDate: "2026-06-01",
  },
];

picker.addEventListener("loomi-date-range-apply", (event) => {
  console.log(event.detail.value);
});
```

## Language

The built-in text, preset names and displayed dates follow the page-wide locale set with
`setLoomiLocale()`. Set `locale` to use another language for one picker:

```html
<loomi-date-range-picker locale="fr"></loomi-date-range-picker>
```

## Events

| Event                          | Detail                |
| ------------------------------ | --------------------- |
| `loomi-date-range-change`      | `{ value, presetId }` |
| `loomi-date-range-apply`       | `{ value, presetId }` |
| `loomi-date-range-open-change` | `{ open }`            |

## Design Notes

- Values use `YYYY-MM-DD` strings so they are simple to pass through web components, React, APIs, and URLs.
- The component does not fetch data. Apps should listen for `loomi-date-range-apply` and refresh reports, tables, or charts.
- Comparison dates are optional and only included in event values when comparison mode is enabled.

<!-- bundle-size:start -->

## Bundle size

About **30.0 KB** minified and gzipped, including its styles and the shared `@loomidev/core` and `@loomidev/theme` code, and excluding `lit`. Icons load one at a time, on first use, and aren't included. Importing `@loomidev/icons/all` to load every Heroicon up front makes it 103.1 KB. Measured by `pnpm check:bundle-size`.

<!-- bundle-size:end -->

## Dependencies

- `@loomidev/button`
- `@loomidev/core`
- `@loomidev/datepicker`
