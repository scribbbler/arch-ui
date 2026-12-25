---
"@superuikit/components": minor
---

`RadioV2` works inside a `RadioGroup`, which sets its name, what is selected and whether it is disabled. Give each one a `value`. On its own it takes `defaultChecked`.

- A `RadioV2` without `checked` now keeps track by itself. Before, it could never be selected. Pass `checked={false}` to keep it unselected.
- Inside a `RadioGroup`, `checked` and `name` on a `RadioV2` with a `value` no longer count. Set them on the group.
