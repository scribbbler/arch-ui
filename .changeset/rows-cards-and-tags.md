---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

List rows, cards and tags can do more. Everything is optional, so what you have looks the same.

- `ListItem`: `href` makes the row a link, and buttons at its end still work. `control` takes a `Checkbox`, `Radio` or `Toggle`, and the whole row turns it on. `disabled` and `isLoading` are new.
- `List`: `isLoading` shows placeholder rows.
- `Card`: `CardMedia` puts a picture above or beside the text. `backgroundImage` puts one behind it, with a dark layer so the words can be read. `colors` takes your own colors.
- `MessageCard`: `imagePlacement`, `imageAlt`, `focalPoint`, `level`, `buttonKind`, `href`, `clickable` and `colors`.
- `Tag`: `size`, `emphasis`, `colors` and `labels`.
- `TagGroup`: `selectionMode` turns tags into filters. `overflow="scroll"` keeps them on one line. It takes HTML attributes such as `aria-label` now.

Fixed:

- Tags in a disabled `TagGroup` look disabled.
- After someone removes a tag, focus moves to the next one. Before, a keyboard started again at the top of the page.
