# Use patterns and shapes with chart colors

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Super UI is mostly black and white, with one accent. A chart with several groups needs more colors, and about 1 in 12 men can't tell some of them apart. Which colors should charts use, and what else tells groups apart?

---

## Considered Options

- Eight colors, each with a pattern or a shape
- Colors only
- Shades of gray or of the accent
- Patterns only when someone asks for them

---

## Decision Outcome

**Chosen: eight colors, each with its own pattern or shape.**

- **One group** uses the accent, so most charts are black and white.
- **Several groups** always take the colors in the same order. The first is black, or near white in the dark theme. Then come blue, orange, teal, purple, yellow, green and magenta. `color` keeps a group in one color across charts.
- **Fills** have a quiet pattern on top. The first group is solid. Parts that touch have a gap between them.
- **Lines and dots** have shapes. High contrast mode adds dashes.
- **Bubbles** are all circles, because sizes of different shapes are hard to compare. They have the patterns.
- **Groups with an order**, such as levels, can use five steps from light to dark with `colors="scale"`.
- **Up and down** in a waterfall are blue and orange, not green and red. Each has its own pattern, and going up has a plus. Totals are black or near white, never the accent, because a blue accent would look like going up.

The tokens are `color-chart-category-1` to `8`, `color-chart-scale-1` to `5`, five from `color-chart-above-strong` to `color-chart-below-strong`, and `color-chart-rest` for the gray groups. All of them have at least 3:1 contrast with the page, with gray areas and with raised cards. The token checks fail if that changes.

Those checks also simulate color blindness. The number is the smallest distance between any two of the eight, in Oklab, times 100. About 2 is just visible.

| Vision | Light | Dark |
|---|---|---|
| Typical | 17.1 | 15.3 |
| No red cones | 9.0 | 7.8 |
| No green cones | 8.9 | 9.2 |
| No blue cones | 8.7 | 9.8 |

### Positive Consequences
- Groups can be told apart without color, in print and in high contrast mode
- One group still looks like the rest of the system

### Negative Consequences
- Patterns add some texture to a chart with many groups
- Colors can't be changed for one chart, only through the tokens
- `color-chart-above-strong`, `color-chart-middle` and `color-chart-below-strong` have no chart that uses them yet

---

## Pros and Cons of the Options

### Eight colors, with patterns and shapes
- Pro: works for everyone, without a setting to find
- Con: a little busier

### Colors only
- Pro: the calmest look
- Con: fails people who can't see the difference

### Shades of gray or of the accent
- Pro: fits the system best
- Con: shades suggest an order, and only about five can be told apart at 3:1 contrast
- Verdict: kept for groups that do have an order

### Patterns only on request
- Pro: calm by default
- Con: the people who need them must find the setting first
- Verdict: ruled out

---

## Revisit Conditions

- If the owner prefers plain fills
- When a chart that shows both sides of a middle, such as a heat map, is built

---

Builds on: [0002-use-three-layer-token-architecture.md](0002-use-three-layer-token-architecture.md), [0017-build-the-component-token-layer.md](0017-build-the-component-token-layer.md), [0024-export-one-component-per-chart.md](0024-export-one-component-per-chart.md)
