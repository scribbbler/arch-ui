---
"@superuikit/components": patch
"@superuikit/tokens": patch
---

Fixes for dates and choices.

- `DateRangePicker` never changes the date in `lockedDate`, also when people type an end before the start on the same day. The times to choose stop at that date.
- An error of `Datepicker` and `DateRangePicker` writes the month as a word, such as "Choose March 4, 2026 or later". People can read 03/04/2026 in two ways. They can type such a date too, also in languages that change the name of a month in a date.
- Days of another month are easier to read in the calendar. The new token is `datepicker-cell-text-outside`.
- `appearance` is a prop of `Datepicker` only. `DateRangePicker` took it and did nothing with it.
- `Combobox` and `CountryPicker` show every choice again after people leave a half search.
- `TimezonePicker` finds your own label for an older id, such as `Asia/Calcutta`, and lists each place once.
