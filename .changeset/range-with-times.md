---
"@superuikit/components": minor
---

`DateRangePicker` can ask for a start and an end time with `showTime`, `timeFormat` and `timeStep`. The end is always later than the start.

Fixes:

- `Datepicker`, `DateRangePicker`, `Timepicker` and `TimezonePicker` show the green outline of a `FormControl` that is `positive`.
- On a page that reads from right to left, a time shows as "09:30 AM", not "AM 09:30".
- A disabled `Stepper` without typing shows its number in gray.
