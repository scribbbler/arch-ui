---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

**Breaking:** `EmptyState` has no icons and no gray circle any more. `icon` is now `illustration`, for a badge illustration: any SVG or image, 64px, or 48px when small. Without one, it shows only its words and buttons. The start screen of a chat, tables and charts look the same as such an empty state. The token `empty-state-icon-bg` is gone.

What to change: rename `icon` to `illustration` and pass a picture that is drawn for this size, not an icon. Remove `icon={null}`.
