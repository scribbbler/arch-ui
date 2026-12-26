---
"@superuikit/components": minor
---

**Breaking:** `SearchField`, `Input` and `Textarea` become empty when your app sets `value` back to `undefined`, like the other fields. They kept the last text before.
