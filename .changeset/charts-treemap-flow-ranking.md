---
"@superuikit/tokens": minor
"@superuikit/components": minor
---

Three more charts, with the same title, summary, keys, states and "Show as table" as the others:

- `TreemapChart` shows many parts of one whole as boxes. `group` keeps boxes that belong together in one color and place.
- `SankeyChart` is a flow chart: bands show how much goes from one step to the next.
- `RankingChart` shows who is first over time. It works out the places from your numbers, with ties and gaps.

New tokens: `chart-step`, `chart-step-size`, `chart-flow`, `chart-flow-active` and `chart-flow-edge`. The words of an empty chart are now smaller than its title.

In all charts, a column without a name of its own now gets a heading with a capital letter in the table: `month` becomes "Month".
