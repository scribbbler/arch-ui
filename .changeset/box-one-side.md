---
"@superuikit/components": patch
---

`Box` keeps its padding and margin in a finished app when you set only `paddingX`, `paddingY`, `marginX` or `marginY`. Some build tools join the sides into one value, and then lost them all. `Grid` with only `rowGap` or `colGap` is safe from the same problem.
