---
"@superuikit/components": patch
---

Styles now survive bundlers and minifiers. The package tells bundlers to keep its CSS, so components no longer lose their look. And Popover, Drawer, Modal and a few smaller styles no longer depend on the order of rules, so a strong minifier can't make an open panel invisible.
