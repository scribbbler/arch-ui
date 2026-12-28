---
"@superuikit/components": minor
---

**Breaking:** A `Button` keeps focus while it loads. It has `aria-disabled="true"` instead of the `disabled` attribute then, and presses do nothing. Tests that look for a disabled button while it loads need a change.
