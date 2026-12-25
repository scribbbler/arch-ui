---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

`AppProvider` is new: one wrapper around your app for the theme, accent, density, words and layers. The providers it is made of still work on their own.

`ThemeProvider` now warns in development when a theme with its own colors makes text hard to read. It names both tokens and their contrast, which has to be at least 4.5:1. It never does this in production.
