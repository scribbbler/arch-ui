---
"@superuikit/components": minor
---

`Modal` and `Drawer` can stay open while people use the page (`isBlocking={false}`), choose what gets focus first (`initialFocus`), and ask before people lose their changes (`hasUnsavedChanges`). `Modal` can go in a corner.

`Drawer` has a ready-made header (`title`) and pinned buttons (`footer`), and can keep its content while it is closed (`keepMounted`).

On a full-screen `Modal`, the footer stays in view when a form holds the body and the footer.

New: `OverlayCloseButton`, a Cancel button that asks first if there are unsaved changes.
