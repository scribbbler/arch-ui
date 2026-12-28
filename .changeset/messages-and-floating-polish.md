---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

**Breaking:** Messages have black text, and tooltips and popovers have more room.

- Alert, Banner, Notification, Snackbar, SystemBanner and Toast: in the soft look, the text, links and buttons are black in light mode and light in dark mode. The background and the icon keep the color of the status. The strong look, tags, badges and hints under a field don't change.
- Titles in messages are medium instead of semibold, with 4px between a title and its text. Icons in Banner, Snackbar and Toast are 24px.
- Banner has no space around it any more, so it lines up with the page. Add your own space, for example with a `Stack`. Its corners, and those of Notification, are 12px.
- Tooltip has more room, corners of 8px and medium text.
- Popover has corners of 12px, and no gray line in light mode. `superui-popover__padding` is 16px. Tour follows, with its text closer to its title.
- Breadcrumbs: a small arrow between steps instead of a slash. For the slash, set `separator="/"`.
- Pagination: buttons have the corners of any other button. For circles, set `shape="circle"`.
- TreeView: even rows of 36px with clearer arrows, and files line up with the folders beside them.
- BottomNavigation: a thinner line on top, and larger rows in the list with the other places.
- MobileHeader: the large title is bold, like other headings.
- New token: `popover.border`.
