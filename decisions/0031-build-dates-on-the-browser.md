# Build dates and calendars on the browser

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

`Datepicker` could only choose one day, in English, with weeks from Sunday. People also need ranges, blocked days, typed dates, a time, other languages, and a calendar without a field. This needs date work: month grids, limits, names, and reading what people type. What do we build it on?

---

## Considered Options

- The browser's own `Date` and `Intl`, with small helpers
- A date library
- The browser's own date field (`<input type="date">`)

---

## Decision Outcome

**Chosen: `Date` and `Intl`, with helpers in `packages/components/src/date-utils/`.** The helpers are not public.

The rules are:

- **Days:** a day is a year, a month and a day in the time zone of the person's device. We never compare days by milliseconds, because a day can have 23 or 25 hours when the clocks change.
- **Names:** come from `Intl`. Not every browser knows the first day of the week, so there is a small table. Apps can set `firstDayOfWeek`.
- **Typed text:** is read when people leave the field or press Enter, never while they type. Any sign between the numbers works, and so do short years and names of months. A date that doesn't exist is an error.
- **Ranges:** a range typed backwards is turned around. A range can't have a blocked day in it.
- **One calendar:** `Calendar`, `RangeCalendar`, `Datepicker` and `DateRangePicker` share `CalendarView`. A range is a component of its own, because its `value` has another type.
- **Times:** stay text, such as `'09:30 AM'`, as they already are in `Timepicker`. `Datepicker` with `showTime` puts the time in its `Date`.

Every new prop is optional. Without them, a `Datepicker` looks and works as before, with one change: the name of a day is now the full date and not only its number, because a number alone says too little to people who can't see the month.

### Positive Consequences
- No new dependency
- Names for every language the browser knows

### Negative Consequences
- We maintain the code that reads typed dates
- Only the Gregorian calendar
- A date and time is in the time zone of the device. For another place, an app adds a `TimezonePicker` and works out the moment itself

---

## Pros and Cons of the Options

### `Date` and `Intl`
- Pro: small, and nothing to update
- Con: `Date` is easy to get wrong, so all its use stays in the helpers, with tests

### A date library
- Pro: less code of our own
- Con: a dependency for every app, for few functions
- Verdict: ruled out

### The browser's own date field
- Pro: nothing to build
- Con: no ranges, blocked days or quick choices, and each browser looks different
- Verdict: ruled out for dates. For times, `Timepicker` offers the device's control with `deviceControl`, because the wheel on a phone is good

---

## Revisit Conditions

- When `Temporal` works in every browser we support
- When a product needs another calendar system
