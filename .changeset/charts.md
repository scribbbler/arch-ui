---
"@superuikit/tokens": minor
"@superuikit/components": minor
---

Eight charts: `BarChart`, `LineChart`, `AreaChart`, `PieChart`, `Sparkline`, `Histogram`, `ScatterChart` and `WaterfallChart`. They take rows like a spreadsheet, and need no chart library.

- Every chart has a title, a summary and "Show as table". The keyboard, touch and the mouse show the same details. Only `Sparkline` is decoration.
- Missing numbers are gaps. Dates follow the reader's language and time zone, also when the clocks change.
- New tokens: `color-chart-*` for eight groups, a scale from light to dark, and up and down. The checks cover contrast and color blindness. `chart-*` sets one chart part at a time.
- Without data, a chart shows a small `EmptyState`.
