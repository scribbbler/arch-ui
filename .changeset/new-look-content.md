---
"@superuikit/components": minor
---

**Breaking:** Avatar, AvatarGroup, Card, Code, DataTable, Divider, DndList, Icon, List, MapMarker, MessageCard, Table, TableGrid, TableSemantic and Tile have the new look.

- Card has 12px corners, a thin border and a bold header. It stands apart from the page in dark mode, and its default `padding` is `card-padding`.
- Tables have a stronger line under the header, none under the last row, and one color for every frame. Table shows a shadow at an edge while there is more to scroll to.
- Rows, tiles and clickable cards show a see-through layer when you hover or press.
- A selected Tile is filled with the accent color.
- DataTable's cells use 14px text, like Table.
- High contrast mode shows the focus ring of a ListItem you can press.
- DndList has rounded corners.

AppShell, Display, FlexGrid, Grid, Heading, Label, Layout and Paragraph use the new design tokens.

- Headings and Display follow the heading font. Label and Paragraph follow the body font.
- AppShell's default widths come from tokens. A collapsed sidebar is 64px wide instead of 60px.
