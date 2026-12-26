---
"@superuikit/components": minor
---

**Breaking:** a layout part inside another one of its kind no longer takes over the outer one's values, so pages can look different.

- A `Box` in a `Box` took over the padding, margin, background, border, corners and shadow it didn't set. Now it has none of them.
- A `Stack`, `Inline`, `Grid`, `GridItem` or `FlexGrid` in another one took over its `gap`, `align`, `justify`, `direction`, `wrap` or place in the grid. Now it starts from the defaults.
- This also counts for a value for each screen size.

If a part inside relied on this, set the value on it too.
