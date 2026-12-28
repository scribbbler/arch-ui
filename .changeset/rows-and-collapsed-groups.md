---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

Two fixes for small spaces.

- SideNavigation: while a group hides the current page, because the group is closed or the menu is collapsed, the group shows the filled icon and the selected background. Screen readers hear that the group is current, but not that it is the page.
- List: two buttons with words at the end of a row go below the text sooner, so the text isn't squeezed on a phone. Buttons with only an icon stay beside the text. New token: `list.text-width-min-actions`.
