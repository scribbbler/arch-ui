---
"@superuikit/components": patch
---

`Datepicker` and `Timepicker` now tell screen readers in a valid way whether the calendar or list is open. The field has the role `combobox`, because a plain text field can't say that. If your tests find the field by the role `textbox`, look for `combobox`. With `allowTyping` or `readOnly` it is still a `textbox`.
