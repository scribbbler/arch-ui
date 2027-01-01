---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

**Breaking:** dark mode has stronger shadows, and errors in `FileUpload` are a darker red. Light mode shadows look the same as before.

- Menus, dialogs, sheets and other things that float stand out from a dark page: their shadows are stronger, and those without a border get a thin light edge.
- `FileUpload`: the words in the area with an error are easier to read.
- New tokens `shadow-floating-small` and `shadow-floating-large`, for something without a border that floats.

What to do:

- Look at your app in dark mode. If you gave a dialog, sheet or calendar a border of your own there, remove it, or it has two edges.
- If you set `shadow-medium`, `shadow-large`, `shadow-xlarge` or `shadow-deep-above` yourself, they no longer change the shadows in dark mode. Set `shadow-component-*`, `shadow-floating-*`, `shadow-overlay` and `shadow-sheet` inside `[data-theme="dark"]` instead.
- Update your visual tests of dark mode, and of `FileUpload` with an error.
