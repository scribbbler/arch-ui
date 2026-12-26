---
"@superuikit/components": minor
---

**Breaking:** a disabled or loading `Button` with `as="a"` has no `href` until it is enabled. So it can no longer be followed with the keyboard, a screen reader or the browser's link menu. It is still announced as an unavailable link. With a router link in `as`, the click is stopped instead. If your code or tests read the `href` of a disabled link, take it from your own data.
