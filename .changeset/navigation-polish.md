---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

**Breaking:** SideNavigation, AppNavBar and HeaderNavigation have clearer type and more room.

- New `activeIcon` on the items of SideNavigation and AppNavBar: another icon for the current item, such as the filled one. It works as in BottomNavigation.
- SideNavigation: icons start further from the edge, items are gray until they are current, and nested items line up with the name above them. The `header` has the look of a title and the `footer` the look of small text, so remove your own styles there. A number no longer makes its row taller. When collapsed, the current item keeps its line at the start.
- AppNavBar: the bar is always at least 56px tall, the title is larger, and the line of the current item lies on the line of the bar.
- HeaderNavigation: 24px between links, and medium text of 16px. The bar is at least 56px tall.
- In the footer of a `SideNavigation`, a name in `<strong>` is black and medium, over a gray second line.
