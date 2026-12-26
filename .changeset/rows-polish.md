---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

**Breaking:** Menus, option lists, accordions, tables and draggable lists have clearer rows.

- Menu and the open list of Combobox: corners of 12px and a shadow without a gray line. In dark they keep a thin edge. Rows of a menu are at least 48px tall, or 36px when compact, with 12px between icon and text.
- Combobox: a check marks the chosen option. It has no fill and no bold text any more, so a fill always shows where the pointer or the keys are.
- Accordion: titles are medium, rows are at least 64px tall, or 48px when compact, and the text is small, gray and right under its title. Titles have a fill on hover and press.
- Table, TableGrid, TableSemantic and DataTable: medium headings, over a line as light as the others. Text in one row shares a line, also beside a tag or a button. Cells of TableSemantic have the 14px text of the other tables.
- DataTable: the checkbox and the row actions are level with the text, cells have 16px at the sides, and the bar for selected rows has a gray surface.
- DndList: rows are at least 64px tall with a line between them, labels are medium, and the handle is 24px. Rows have a light fill on hover in place of a frame.
- Button: an icon in place of the words of a square or round button sits in the middle.
- New tokens: `color.border.floating`, `menu.border`, `menu.item-height`, `menu.item-height-compact`, `combobox.border`, `combobox.radius`, `accordion.row-height`, `accordion.row-height-compact`, `dnd-list.row-height` and `dnd-list.divider`.
