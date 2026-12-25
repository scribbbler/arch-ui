---
"@superuikit/components": patch
---

A disabled or loading `Button` with `as="a"` can no longer be followed with the keyboard, a screen reader or the browser's link menu. It has no `href` until it is enabled, and is still announced as an unavailable link. With a router link in `as`, the click is stopped instead.
