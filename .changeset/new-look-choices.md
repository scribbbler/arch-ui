---
"@superuikit/components": minor
---

**Breaking:** checkboxes, radios, ratings, sliders and toggles have the new look. Props stay the same.

- Checked boxes, selected radios, filled stars, sliders and toggles that are on all follow the accent.
- Empty boxes and circles have a darker outline, so you can see them on the page. They darken a little on hover and press.
- A checked box or radio with an error is filled red.
- `Checkbox` and `Radio` labels have regular weight, like `CheckboxV2` and `RadioV2`.
- `Slider`: the line is filled up to the handle, and the handle has the accent color, so you can see it in dark mode. The focus ring goes round the handle.
- `Slider` sets `--superui-slider-progress` on its input, from 0 to 1.
- `Toggle`: when it is on, the track has the accent color. It now also works in right-to-left pages.
- `CheckboxGroup`: its checkboxes now look disabled when the group is.
- `Checkbox`, `Radio` and `Toggle` have a clickable area at least 44px tall.
- `Checkbox`, `Radio`, `Toggle` and `Slider` show their state in high contrast mode.
