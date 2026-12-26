---
"@superuikit/components": minor
---

**Breaking:** give every radio group on a page its own `name`. Groups that share one now have one choice between them, because the browser counts them as one set. Before, each showed its own.

`Radio` works without a `RadioGroup`. Use `checked` with `onChange`, or `defaultChecked` to let the browser keep track. Give radios that belong together the same `name`. Inside a `RadioGroup`, the group still decides.
