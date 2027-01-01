---
"@superuikit/components": minor
---

`PaymentCardExpiry` and `PaymentCardCode` are new fields that join with `PaymentCard` in a `FieldGroup`. For real cards, keep using your payment provider's own fields.

- `PaymentCard`: `clearable`, `readOnly`, `required`, `placeholder`, `labels`, `defaultValue`, `onBlur`, and the helper `getCardType`. The cursor stays in place when people edit in the middle. Mastercard numbers that start with 2 are recognized. Numbers of other brands that start with 3 or 5 no longer say "Amex" or "MC".
- `PinCode`: `onComplete`, `autoAdvance`, `autoFocus`, `name`, `positive`, `readOnly`, `required`, `labels` and `defaultValue`. Phones can fill in the whole code, and long codes fit on narrow screens.
- Both read `FormControl`.
