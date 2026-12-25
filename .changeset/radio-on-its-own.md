---
"@superuikit/components": minor
---

`Radio` works without a `RadioGroup`. Use `checked` with `onChange`, or `defaultChecked` to let the browser keep track. Give radios that belong together the same `name`. Inside a `RadioGroup`, the group still decides.

Check the `name` of your groups: groups that share one on the same page now show only one selection between them, because the browser counts them as one set. Before, each showed its own. Give every group its own `name`.
