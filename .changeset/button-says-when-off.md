---
"@superuikit/components": minor
---

**Breaking:** `isSelected={false}` on a `Button` sets `aria-pressed="false"`. Before, nothing said that it was off. The same goes for the buttons in a `ButtonGroup` with `selected`.

If a button isn't an on/off button, leave `isSelected` out. If your tests check that the attribute is missing, look for `"false"`. An `aria-pressed` you pass is kept.
