---
"@superuikit/components": minor
---

**Breaking:** buttons have the new look. Props stay the same.

- Hover and pressed are see-through layers over the button's color. Main buttons follow the accent.
- With Tab, a button gets a ring around it and a thin gap inside. A click shows no ring.
- A selected button keeps its color and gets a ring. A selected secondary button takes the main color. `dangerSecondary` and `dangerTertiary` now have a selected look too.
- A loading button keeps its color and height, with the spinner next to the label.
- `dangerSecondary` is gray with red text, no longer pink.
- Icons sit 8px from the label, not 16px.
- `ButtonTimed`: the time bar shows on every kind, and you can read the label over it in dark mode.
- `ButtonGroup`: a disabled group uses the disabled colors, no longer half opacity. Buttons inside a fragment count as separate options.
- `SegmentedControl`: the chosen option follows the accent, and the others are quieter.
- `Stepper`: the buttons touch the outline, so it is narrower. When you stretch it, the number takes the extra space.
- `ButtonDock` puts its actions in a row when there is 600px or more inside its padding, no longer just above that.
