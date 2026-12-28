---
"@superuikit/components": minor
---

**Breaking:** text fields, lists to choose from, pickers and file uploads have the new look. Props stay the same.

- Fields are white with a thin outline. Read-only and disabled fields are gray. A read-only field with an error or success keeps its thin red or green outline.
- Clicked into or typed in, a field has a thick outline in the accent color. The blue focus ring only shows when you reach the field with Tab, until you start typing.
- Error and success have a thin outline, which gets thick while you type.
- `FormErrorMessage` starts with a warning triangle. Labels are a little smaller, messages a little larger.
- `Select` and `Combobox`: the arrow points up while the list is open.
- `Combobox`: the open list stands apart from the page in dark mode. The arrow is dimmed when the field is disabled.
- `Textarea`: the clear button and the status icon sit side by side.
- The skeleton of a field is as tall as the field. For `Textarea` it follows `rows`.
- Rules for class names that `Select` never used are gone, such as `superui-select__dropdown`.
- `Datepicker`, `Timepicker`, `TimezonePicker`, `PhoneInput` and `PaymentCard` look like `Input`: white with a thin outline, a thick outline in the accent color while in use, and the blue focus ring only for Tab.
- The open calendar and lists stand apart from the page in dark mode.
- `Datepicker`: the chosen day is filled with the accent color. Today has an outline and bold text.
- `Datepicker`, `Timepicker` and `TimezonePicker` have a red outline with `aria-invalid`.
- `PhoneInput`: a line separates the country code from the number. The status icon is inside the field, and an error shows round both parts.
- `PaymentCard`: the card brand no longer touches the edge.
- `FileUpload`: the error message starts with a warning triangle.
- `Datepicker`, `Timepicker` and `TimezonePicker` have a green outline when `complete`.
- `PaymentCard` shows a card icon until the brand is known.
- `PinCode`: the boxes sit in a new wrapper, `superui-pincode__digits`. If your styles or tests expect them directly inside `superui-pincode`, update them.
- `TimezonePicker`: reached with Tab, it keeps the blue focus ring while its list is open, until you start typing.
- `PinCode`, `PaymentCard` and `PhoneInput`: numbers read left to right in right-to-left pages.
