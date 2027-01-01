---
"@superuikit/components": minor
---

**Breaking:** `ButtonTimed` tells screen readers the time at the start and near the end, not every second. Its timer has no `aria-live` anymore. If your tests look for it, look for the message in the shared region instead: `.superui-announcer`.
