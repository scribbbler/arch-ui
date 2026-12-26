# Send form values without the language of the page

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A pottery studio has a booking form. A field with a `name` sends its value to the studio's server. Some fields sent the text on the screen, such as `09:30 PM`, or `Paris (UTC+01:00)`. That text changes with the language and settings of the reader. Other fields took a `name` and sent nothing.

What should a field send, so that a server can read it without knowing the page?

---

## Considered Options

- Send a value in a fixed form, the same in every language
- Send the text on the screen
- Send nothing, and leave it to the app

---

## Decision Outcome

**Chosen: a value in a fixed form, the same in every language.**

| Field | Sends | Example |
|---|---|---|
| `Datepicker` | the date, with the time if it shows one | `2026-03-14`, `2026-03-14T09:30` |
| `DateRangePicker` | the same twice, with `startName` and `endName` | `2026-03-14` |
| `Timepicker` | the time with 24 hours | `21:30` |
| `TimezonePicker` | the id of the zone | `Europe/Paris` |
| `CountryPicker` | the country code | `SE` |
| `PhoneInput` | the digits, and the country code with `countryName` | `15112345`, `DE` |
| `DurationPicker` | minutes | `90` |
| `Rating`, `Stepper`, `Slider`, `RangeSlider` | the number | `4` |
| `Combobox` | the id of each choice | `coffee` |
| Others | the text people typed, or the `value` of the choice | `Mug` |

An empty field sends an empty text, as the fields of the browser do. Only a `Combobox` with `multi` sends nothing then, because it sends one value for each choice. A disabled one sends nothing. While the text in a field is wrong, the form sends the last good value.

Dates and times are those that the reader sees, without a time zone. Ask for the zone with a `TimezonePicker`.

**These send nothing, on purpose:**
- `PaymentCard`, `PaymentCardExpiry` and `PaymentCardCode`. Card data goes to a payment service, and never to the studio's server.
- `FileUpload`. It gives the files to the app, which sends each one.
- `SegmentedControl`. It switches what people see.

### Positive Consequences
- One way to read each field on the server, for every page
- A test checks every field on an English, a German and an Arabic page

### Negative Consequences
- Servers that read the old text have to change
- `PhoneInput` sends its country and its digits apart. In many countries people type a 0 that is left out from abroad, so putting them together would give wrong numbers

---

## Pros and Cons of the Options

### Send the text on the screen
- Pro: simple, and what people saw
- Con: `03/04/2026` is two different days, and the server can't tell which
- Verdict: ruled out

### Send nothing, and leave it to the app
- Pro: nothing can go wrong in the field
- Con: every app writes the same code, and a form without JavaScript code of its own can't work
- Verdict: ruled out

---

## Revisit Conditions

- When we can turn a phone number into its international form without a large list
- When a field gets a value that none of these forms fit
