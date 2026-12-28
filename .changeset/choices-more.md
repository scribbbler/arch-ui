---
"@superuikit/components": minor
---

`TileGroup` is new. It lets people pick one or several tiles, with real radios and checkboxes.

- `Tile`: `label`, `description`, `media`, `href`, `onClick`, `loading`, and `value` for a group.
- `CheckboxGroup`: `value`, `defaultValue`, `onChange`, `name`, `errorMessage`, `required`, and `selectAllLabel` for a checkbox that checks all the others.
- `RadioGroup`: `errorMessage` and `required`. `Radio`: `error`. `CheckboxV2`: `value` and `name`.
- `Toggle`: `labelPlacement`, `fullWidth`, `onIcon` and `offIcon`.
- Checkboxes, radios and their groups take `disabled` and `invalid` from the `FormControl` around them.
