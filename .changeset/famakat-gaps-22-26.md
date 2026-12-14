---
"@loomidev/calendar": minor
"@loomidev/chart": minor
"@loomidev/statistic": minor
"@loomidev/table": minor
---

Month view in `<loomi-calendar>` draws all-day and multi-day events under the day numbers, with timed events below them, and a week grows to fit its events instead of being covered by the next one. `<loomi-chart>` bar, line, area, scatter and heatmap charts fill the width of their container with text that stays the same size, the left space fits the y-axis numbers, and the new `flush` attribute removes the space beside the plot. `<loomi-statistic>` adds `--loomi-stat-number-size` and the `number` and `currency` parts. `<loomi-table>` moves to the last page with rows when its data shrinks, adds a rows-per-page picker with `page-size-options`, includes `pageSize` in `loomi-page-change`, and no longer sends that event twice.
