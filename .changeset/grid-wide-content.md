---
"@superuikit/components": patch
---

**Breaking:** `Grid` no longer gets wider than a phone when something in it is wide. Its columns share the room equally, long words go on in the next line, and pictures straight in the grid or in one of its items shrink to fit. A wide table or code in a `CardBody` scrolls instead of being cut off.

This can change how an existing `Grid` looks: a column that grew to fit wide content is now as wide as the others.
