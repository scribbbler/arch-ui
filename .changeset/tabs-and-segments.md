---
"@superuikit/components": minor
---

`Tabs` can show a `description` and a `badge` in each tab, and something at the end of the row with `endContent`. With `activation="manual"` the arrow keys only move the focus, and Enter opens the tab. With `isAnimated` the active line slides.

The options of `SegmentedControl` can have an `artwork`, a `description`, a `badge`, a hidden label, and can be `disabled` one by one. A crowded control now scrolls instead of cutting off its labels.

Both take an `aria-label`, and scroll to the chosen item by themselves. In a right-to-left page, the left and right arrow keys of `Tabs`, `TabsMotion` and `SegmentedControl` now move the way they point.
