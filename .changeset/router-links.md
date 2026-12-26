---
"@superuikit/components": minor
---

`Card`, `Tile` and `Link` take `linkComponent`, the link of your router, so the page doesn't load again. It works as in the navigation and menus.

`ListItem` takes `linkComponent` too. Its old name for this, `linkAs`, still works but is deprecated. If both are set, `linkComponent` wins.
