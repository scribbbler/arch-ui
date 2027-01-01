---
"@superuikit/components": minor
---

**Breaking:** `DndList` no longer uses the browser's own drag feature, because that has no touch.

- Rows have no `draggable` attribute. If your tests send `dragstart` or `drop`, use pointer events or the arrow keys.
- The class `superui-dnd-list__item--drag-over` is no longer set, because the rows move to make room. Remove your styles for it.
