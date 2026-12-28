---
'@superuikit/tokens': patch
'@superuikit/components': patch
---

Data table keeps names on one line when there is room, and words in small fields line up in TableGrid.

- Data table: the name column keeps the width of its names, up to 240px. When the table no longer fits, it scrolls inside its own frame. To choose the width yourself, give the column a `width` or a `minWidth`.
- Data table: less empty space beside the checkboxes and the row actions.
- TableGrid: the words in a small Input line up with the words in the cells beside it.
