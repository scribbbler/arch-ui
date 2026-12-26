---
"@superuikit/components": minor
---

**Breaking:** `Calendar`, `RangeCalendar`, `Datepicker`, `DateRangePicker`, `TimezonePicker` and `PhoneInput` follow the `lang` of the page. They were in US English before.

If the `html` element of your page has another `lang` than `en` or `en-US`, months, days, countries and time zones get their names in that language. The order of a date, the way typed dates are read, the first day of the week, and 12 or 24 hours follow too. On an `en-GB` page, 03/04/2026 is now the third of April.

To keep what you had, set `locale="en-US"`. A `Timepicker` without `format` shows the usual hours of the page as well, but still gives `onChange` a time such as `'09:30 PM'`. Set `format="12"` to keep AM and PM on the screen.
