---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

**Breaking:** the parts on a map have more room and softer edges.

- MapMarker: 24, 36 or 48px tall. It was 24, 28 or 36. The words are medium weight, with more room beside them. The point still touches the same spot.
- MapLabel: more room around the words.
- MapLabel and MapControls: no dark line on a light map, only a shadow. A dark theme and high contrast mode still draw an edge.
- MapControls: larger icons, and a line between the zoom buttons. When your place is found or the layers are open, the icon has the accent color too.
