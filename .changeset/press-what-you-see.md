---
'@superuikit/components': minor
---

**Breaking:** A press always reaches the control you see. Small controls had an unseen area, 44px tall, that could cover the one above.

- Checkbox, CheckboxV2, Radio, RadioV2 and Toggle: you press the row you see, at least 24px tall. In a `CheckboxGroup` or `RadioGroup`, the space between two options belongs to them, so there is no gap.
- Toggle: the smallest size is in the middle of its label.
- Button: `xxsmall`, `xsmall` and `small` have no unseen area. For touch screens, use `medium` or larger, or leave space around them.
- DataTable: the whole cell of a checkbox can be pressed.
- PageControl: the areas of two dots no longer overlap. The row is 8px taller.
- The close buttons of messages and dialogs, the thumbs of AiFeedback and the handle of a Sheet no longer cover what is beside them.
- Input, SearchField, Textarea and PaymentCard: the clear cross is 20px and 16px from the edge, in line with the arrow of a Select and a Combobox.
- The icon of a filter in the head of a Table is 16px.
- Timepicker, PhoneInput and TimezonePicker: the open list has corners of 12px, like the other lists.
