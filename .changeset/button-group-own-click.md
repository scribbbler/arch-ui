---
"@superuikit/components": patch
---

A button in a `ButtonGroup` runs its own `onClick`, and then the group's `onChange`. Before, its `onClick` never ran. Call `preventDefault` in it to skip `onChange`.
