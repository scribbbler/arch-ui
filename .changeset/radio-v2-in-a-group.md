---
"@superuikit/components": minor
---

**Breaking:** a `RadioV2` without `checked` now keeps track by itself. Before, it could never be selected. Inside a `RadioGroup`, the group now decides.

What to change:

- To keep a `RadioV2` unselected, pass `checked={false}`.
- Inside a `RadioGroup`, set `name` and `value` on the group. On a `RadioV2` with a `value`, `checked` and `name` no longer count there.

New: `RadioV2` works inside a `RadioGroup`, which sets its name, what is selected and whether it is disabled. Give each one a `value`. On its own it takes `defaultChecked`.
