---
"@superuikit/components": minor
---

**Breaking:** overlays have a new look, in line with the new design tokens.

- Dialog, Modal, Drawer, Sheet, Popover and Menu stand apart from the page in dark mode.
- Tooltip is black, and light in dark mode.
- A deleting Dialog has a solid red button.
- Fields inside an overlay show their whole focus ring.
- Drawer's default width and the waiting times of Tooltip and Popover come from tokens.

Fixes in Popover and Portal:

- A Popover that opens on hover, or that is open from the start, now shows. Before, it stayed invisible.
- A Popover with `triggerType="hover"` also opens on keyboard focus. It leaves focus on the trigger, and Tab goes into the panel. Escape closes it.
- The side arrows of Popover point at the trigger in right-to-left pages.
- Content in a Portal follows a theme, accent or density that is added or changed later. It always has one wrapper element now, so it keeps its state.
