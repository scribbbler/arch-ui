---
"@superuikit/components": minor
---

**Breaking:** `Rating` no longer puts `aria-valuenow`, `aria-valuemin` and `aria-valuemax` on a radio group, where they aren't allowed. The chosen star is the value. With `readOnly`, that star is named after the exact value, such as "3.5 stars". If your tests read `aria-valuenow`, look for the checked radio.
