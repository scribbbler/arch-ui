---
"@superuikit/components": minor
---

**Breaking:** the field of a `Datepicker` or `Timepicker` has the role `combobox`, not `textbox`. A plain text field can't tell screen readers whether the calendar or list is open. If your tests find the field by the role `textbox`, look for `combobox`. With `allowTyping` or `readOnly` it is still a `textbox`.
