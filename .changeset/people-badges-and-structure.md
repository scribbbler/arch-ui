---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

Nine components can do more. Everything is optional.

- `DndList`: people can drag rows with a finger or a pen. Space picks a row up, Escape puts it back, and every move is announced. `hasMoveButtons`, `handleIcon` and `labels` are new.
- `Stepper`: `isEditable` lets people type a number. `formatValue` writes it your way, such as "1 h 30 min".
- `Accordion`: `size="compact"`, `variant="inset"` and `headingLevel`.
- `Avatar`: shows an icon when there is no `name`. `isColored` gives each person a color.
- `Badge`: `emphasis`, `max`, `label`, `anchorShape` and `offset`.
- `Divider`: `weight` and `isDecorative`.
- `Heading`: takes `id` and other HTML attributes. `HeadingSection` sets the level by nesting.
- `TreeView`: `showGuides`, `openIcon`, `closedIcon`, `keepClosed`, and `endEnhancer` on a row. Typing a letter jumps to a row, and Tab reaches the buttons in the current row.
- `Rating`: `icon` for hearts, faces or your own, and `isCompact` for one icon with a number.

Fixed:

- Links in a closed `Accordion` section could still get focus.
- Moving a `DndList` row with the arrow keys could lose focus.
- A `Badge` in a corner sat too far in, from right to left.

`DndList` rows no longer have the `draggable` attribute, because the browser's own drag feature has no touch. If your tests send `dragstart` or `drop`, use pointer events or the arrow keys.
