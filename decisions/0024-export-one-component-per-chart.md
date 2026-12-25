# Export one component per chart, drawn with our own SVG

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Super UI had no charts. People who don't write code, and AI agents, should get a correct and accessible chart on the first try. How many components should there be, what should they ask for, and who draws them?

---

## Considered Options

- One component per chart, with options for its variants
- One `Chart` component with a `type`
- Building blocks, such as axes and bars, that you put together
- A chart library behind our own components

---

## Decision Outcome

**Chosen: one component per chart.** There are eight: `BarChart`, `LineChart`, `AreaChart`, `PieChart`, `Sparkline`, `Histogram`, `ScatterChart` and `WaterfallChart`. The name says what you get, and each accepts only the options that make sense for it. A variant that takes the same data is an option: stacked bars are `layout="stacked"`, a donut is `shape="donut"`, and bubbles are `bubble`.

The rules are:

- **Data:** rows, as in a spreadsheet. `x` and `y` are the names of columns. Dates are `Date` objects or text such as `2026-03-14`.
- **Words:** `title` and `summary` are required. A chart without them is a mistake that TypeScript catches.
- **Missing numbers:** always a gap, never zero. In a stack, the whole row is a gap, because its sum is not known.
- **Zero:** bars, areas and waterfalls always start there. `LineChart` does too, unless you set `startAtZero={false}`.
- **Too many groups:** after eight, parts of a whole are added up as "Other", and lines or bars side by side turn gray. A pie does this after six parts. The table still lists all of them.
- **Table:** "Show as table" is always there and can't be turned off.
- **Keyboard:** the picture is one tab stop with `role="application"`, so arrow keys reach it while a screen reader is on. A live region says each point. Hover is not announced.
- **Right to left:** the picture is mirrored, and arrow keys follow what you see.
- **Space:** a server can't measure, so the first draw is 640px wide and scales with its box. The browser then measures and draws again. The first draw also uses `en-US` and UTC, unless you set `locale` and `timeZone`.
- **Measured values:** the drawing uses SVG attributes. The place of the details box is a CSS variable, set from code, like the fill of `Slider`. There are no inline styles.
- **Files:** all charts share one folder, one stylesheet and one manifest, `Charts.manifest.json`, which lists each chart under `subComponents`.

### Positive Consequences
- The name of the chart is the choice, so there is less to get wrong
- Every chart has the same frame, keys, table and states
- No new dependency

### Negative Consequences
- We own the code for scales, dates and labels, and must test it
- Text width is estimated, so a name may be cut a little early
- The MCP server knows the manifest `Charts`, and not `BarChart` by itself

---

## Pros and Cons of the Options

### One component per chart
- Pro: options that don't fit a chart don't exist
- Con: more names to export

### One `Chart` with a `type`
- Pro: one name to remember
- Con: most options would only work for some types, and errors would be hard to understand

### Building blocks
- Pro: can draw almost anything
- Con: easy to leave out the axis, the table or the words
- Verdict: ruled out, but the parts inside are separate files, so this stays possible

### A chart library
- Pro: many charts at once
- Con: a large dependency, and its keyboard and screen reader support would not be ours to fix
- Verdict: ruled out

---

## Revisit Conditions

- When the MCP server can read a component from `subComponents`
- If people often need two chart types in one picture
- When ranking over time, treemap or flow charts are built

---

Builds on: [0009-use-labels-prop-for-internationalisation.md](0009-use-labels-prop-for-internationalisation.md), [0025-use-patterns-and-shapes-with-chart-colors.md](0025-use-patterns-and-shapes-with-chart-colors.md)
