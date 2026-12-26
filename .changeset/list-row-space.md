---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

**Breaking:** list rows have more room and a calmer look.

- A `ListItem` is 64px tall with one line and 76px with two. It was 48 and 64. For rows of 48px, set `sublist`. A `ListItemLabel` inside follows by itself.
- Icons, small pictures and a checkbox at the start all sit in the middle of the same 64px, so the text of every row lines up. Remove any space you added there yourself.
- The second line is gray, with a little space above it.
- The line between rows runs to the edge, also when something is at the end.
- With little room, such as on a phone, buttons at the end move below the text instead of squeezing it. Several things in `endEnhancer` get 8px between them, so remove your own gap.
- In a tall row, the icon, picture or checkbox stays at the top, beside the first lines.
- `artworkSize` now works for our icons: 16, 24 or 36px. Without it, an icon keeps its own size.
- A `ListItemLabel` as `endEnhancer` lines up with the end, for a price and how it was paid.
- What is at the end of a `ListHeading` is on its last line, is no longer cut off, and keeps its whole focus ring.
- New tokens: `list-row-height-compact`, `list-picture-width` and `list-text-width-min`.
