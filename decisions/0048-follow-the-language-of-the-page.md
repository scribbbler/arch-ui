# Follow the language of the page

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Dates, countries, time zones and lengths of time have names in every language. Our tables and charts already follow the `lang` of the page. But a `Datepicker` on a German page showed "March" and read 03/04 the American way, unless the app set `locale` on each one. That isn't only odd. People choose the wrong day.

`AppProvider` takes words, not a language. ADR 0044 leaves the language to the `html` element, where a server writes it.

Where do the names come from, and which language do they follow?

---

## Considered Options

- Follow the `lang` of the page, with names from the browser
- Follow the language of the browser
- A new `language` on `AppProvider`
- US English, unless the app sets `locale`

---

## Decision Outcome

**Chosen: follow the `lang` of the page, with names from the browser.**

- **`locale` always wins.** Then comes the `lang` of the `html` element. If it is missing or not a language, it is `en-US`.
- **The server writes US English, and the browser corrects it** right after it takes over, without an error. This is how our tables work. To avoid the change, set `locale`.
- **Typed dates are read in the language they are shown in**, and so are the errors.
- **Hours follow too:** 21:30 on a German page, 9:30 PM on an American one. `timeFormat` and `format` still win.
- **A `Timepicker` without `format` still gives the app `'09:30 PM'`.** Only what people see changes. Otherwise the saved text would depend on the page.
- **The browser knows the names** of countries, zones and units, through `Intl`. We add no lists and no package. If it doesn't know a language, the names are in English.
- **English pages keep our own names for time zones**, such as "Eastern Time (US)". They are shorter than those of the browser.
- **Our own words stay in `labels`**, as ADR 0009 says.

This is for `Calendar`, `RangeCalendar`, `Datepicker`, `DateRangePicker`, `Timepicker`, `TimezonePicker`, `DurationPicker`, `CountryPicker` and `PhoneInput`.

### Positive Consequences
- One `lang` on the page is enough
- A typed 03/04 means what people expect
- No list of names to keep up to date

### Negative Consequences
- Existing apps with another `lang` look different. `en-GB` pages get 14/03/2026 and 24 hours
- Without `locale`, a page from the server shows American dates for a moment
- Names can differ a little between browsers
- `formatDuration` is a plain function, so it can't follow the page. It needs a `locale`

---

## Pros and Cons of the Options

### Follow the language of the browser
- Pro: it is the reader's own
- Con: German dates in the middle of an English page
- Verdict: ruled out

### A new `language` on `AppProvider`
- Pro: the server could know it, so nothing changes after loading
- Con: a second place to say the same, and screen readers need the one on the page anyway
- Verdict: possible later. It would come between `locale` and the page

### US English, unless the app sets `locale`
- Pro: nothing changes
- Con: easy to forget, and wrong dates don't look wrong
- Verdict: ruled out

---

## Revisit Conditions

- If people notice the change after a page from a server loads
- If an app shows two languages on one page. Then the nearest `lang`, and not only the one of the page, should count
