---
"@superuikit/tokens": minor
"@superuikit/components": minor
---

`MapMarker` can do more. All new props are optional, and markers you already have look the same.

- `icon`, `badge`, `caption` and `stem` change what it shows.
- `hasOutline` adds an edge in the opposite color, so it shows on light and dark maps.
- `isSelected` and `isDragging` show the chosen and the lifted marker.
- `onClick` makes it a button.
- `isDraggable` lets people move it with a pointer or the arrow keys.
- `position` puts it on a map in pixels. If your map places markers itself, `getMapMarkerAnchor` gives the point that touches the map.
- Fixed: in high contrast mode, the pointer was a box and the marker had no edge.
- New tokens, all starting with `map-marker-`.
