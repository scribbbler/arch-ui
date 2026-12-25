---
"@superuikit/components": minor
---

Buttons can do more. Everything is optional, so your buttons look the same as before.

- `Button`: `hasBackground` keeps it readable on a photo or a map. `colors` gives one button its own background and text color, and warns in development when they are hard to read together.
- `ButtonGroup`: `overflow` lets a long group wrap or scroll. It takes HTML attributes such as `aria-label` now.
- `ButtonDock`: `note` shows a line above the buttons. The dock leaves room for a phone's home bar.
- `ButtonTimed`: `isPaused` stops the clock while the button still works, `moreTime` adds a button for more time, and `labels` replaces the words.

Changed for screen readers:

- `isSelected={false}` on a `Button` sets `aria-pressed="false"`. Before, nothing said that it was off. An `aria-pressed` you pass is kept. If a button isn't an on/off button, leave `isSelected` out. If your tests check that the attribute is missing, look for `"false"`.
- The same goes for the buttons in a `ButtonGroup` with `selected`.
- `ButtonTimed` says the time at the start and near the end, not every second.
