---
"@superuikit/components": minor
---

Every field starts over when its form is reset. `Combobox`, `CountryPicker`, `Datepicker`, `DateRangePicker`, `PhoneInput`, `PinCode`, `PaymentCard`, `PaymentCardExpiry` and `PaymentCardCode` kept what people had typed or chosen.

- Your app doesn't hear about it through `onChange`, the same as with a plain HTML field. If your app keeps the value, put it back in `onReset` of the form.
- `Checkbox`, `CheckboxV2`, `RadioGroup`, `Select` and `Toggle` keep showing the value of your app after a reset. They could show another one.
- The clear button of `Input` and `Textarea` follows a reset, `Textarea` with `autoResize` gets its height back, and `FileUpload` takes its messages away.
- `useInputMask` goes back to `defaultValue` as well.
