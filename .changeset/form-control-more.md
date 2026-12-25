---
"@superuikit/components": minor
---

Form fields can say and do more:

- `FormControl` has `optional`, `readOnly`, `positive` and `labels`. New parts are `FormSuccessMessage`, `FormCounter` and `FieldGroup`, which joins fields in one row. `FormLabel` has `endContent`.
- `Input` has `revealable`, for a button that shows the password, and `labels`. `Textarea` has `labels`. `Select` has `readOnly`.
- `PhoneInput` reads `FormControl`, and has `readOnly`, `required`, `id` and the `aria-` names.

Fixes:

- The clear button of `Input` calls `onChange` once instead of twice, works in a field without `value`, and can be reached with Tab. The one of `Textarea` empties a field without `value` too.
- `autoResize` fits text that is there from the start.
