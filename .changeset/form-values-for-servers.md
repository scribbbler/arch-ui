---
"@superuikit/components": minor
---

**Breaking:** fields send their value in one way, whatever the language of the page. If your server reads one of these from a form, change how it reads them:

| Field | Sends |
|---|---|
| `Datepicker` | `2026-03-14`, or `2026-03-14T09:30` with `showTime` |
| `Timepicker` | `21:30`. Before, it was the text on the screen, such as `09:30 PM` |
| `TimezonePicker` | the id, such as `Europe/Paris`. Before, it was the text on the screen |

- New are `startName` and `endName` on `DateRangePicker`, `countryName` on `PhoneInput`, and `name` on `PhoneInput`, `Rating` and `Stepper`. Phone numbers are sent as digits without spaces.
- An empty field sends an empty text. `Combobox` and `CountryPicker` did not send anything before. An empty `Combobox` with `multi` still sends nothing.
- `PaymentCardExpiry` and `PaymentCardCode` have no `name` anymore. Like `PaymentCard`, they keep card data out of your forms. Read it with `onChange` and give it to your payment service.
