---
"@superuikit/components": minor
---

**Breaking:** `Grid` is no longer a CSS container. Its columns follow the screen, also for a `Grid` in a `Grid`. Put a `Box isContainer` around a `Grid` that should follow its space. Do the same if you wrote `@container` rules for things in a `Grid`.
