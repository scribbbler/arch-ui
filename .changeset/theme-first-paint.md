---
'@superuikit/components': patch
---

An app that runs only in the browser shows its theme, accent and density from the first picture. Before, `AppProvider`, and `ThemeProvider` with `applyToRoot`, could show black buttons that faded to the accent. If a server makes your page, write `data-theme`, `data-accent` and `data-density` on the html element too.
