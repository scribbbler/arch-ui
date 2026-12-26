---
"@superuikit/components": minor
---

**Breaking:** `useFormControl` gives five more fields: `readOnly`, `optional`, `positive`, `messageIds` and `hasLabel`. They are required in the type `FormControlContextValue`. If you make such a value yourself, for example in a test, add them. If you only read it, there is nothing to do.
