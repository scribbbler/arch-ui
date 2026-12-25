---
"@superuikit/components": minor
---

`Combobox` takes longer and richer lists:

- Options can have a `group`, a `description` and a picture (`media`).
- `filterOptions={false}` leaves the search to a server. `loadError` says when it failed.
- `creatable` works without `onCreate`: the typed text is the value.
- `value` and `inputValue` are optional, and there is a `defaultValue`.
- Long lists of thousands of options open fast.
- New: `readOnly`, `required`, `name`, `labels`, `id` and the `aria-` names. It reads `FormControl`.

Fixes:

- The field shows the choice right away, not only after people leave it.
- The clear button can be reached with Tab. Backspace clears one choice too.
- Removing a choice no longer opens the list.
