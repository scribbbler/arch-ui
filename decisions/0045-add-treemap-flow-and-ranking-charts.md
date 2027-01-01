# Add treemap, flow and ranking charts

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

ADR 0024 left out three charts: many parts of a whole as boxes, amounts that flow between steps, and places in a ranking over time. What are they called, what do they ask for, and how do they stay readable without color?

---

## Considered Options

- Three more components in the same frame
- Options on charts we have, such as `LineChart` with a ranking
- One flow chart with a color for every step

---

## Decision Outcome

**Chosen: three more components in the same frame.** They are `TreemapChart`, `SankeyChart` and `RankingChart`. They follow every rule of ADR 0024: rows of data, a title and a summary, "Show as table", one tab stop, and the shared states.

- **Names:** "Sankey" is the word in `SankeyChart`, because "flow chart" also means a drawing of decisions. People read "Flow chart" in the docs.
- **Words on a color** stand on a clear background. No single text color is readable on all eight colors and their patterns.
- **Treemap:** a group sets the color and the place. Its name is in the legend and not above its boxes, because a title inside would take space and make the sizes wrong. After eight groups, the smallest share a gray, last.
- **Flow chart:** steps are black and bands are light gray with a dark edge, so that names can stand on them. Names tell the steps apart, so no color is needed, and the chosen band gets an edge in the accent. When there is no room for every name, the largest steps come first. The details and the table have them all. A band that skips a column goes around the steps in between. A band that goes back to an earlier step isn't drawn: a line of text says how many there are, and the table lists them.
- **Flow chart keys:** up and down go to the next step. Left and right go through the step and the bands that leave it.
- **Ranking:** takes the amounts and works out the places, so nobody has to do it by hand. `order="given"` is for data that has places. Equal amounts share a place and the next one is skipped. A tie is one mark with how many share the place, and the details name them. A missing number is a gap.
- **Height:** flow charts and rankings get taller when names would touch.

### Positive Consequences
- All the common charts are there, and they work the same way
- No new dependency

### Negative Consequences
- Boxes and steps that are too small have no name in the picture
- A flow chart can't show circles
- `ChartLabels` has eight more words to translate

---

## Pros and Cons of the Options

### Three more components
- Pro: options that don't fit a chart don't exist
- Con: more names to export

### Options on charts we have
- Pro: fewer names
- Con: a ranking has no zero, no axis of amounts and no missing sum, so most options of `LineChart` would not apply
- Verdict: ruled out. The parts inside are shared instead

### A color for every step
- Pro: bands are easier to follow
- Con: the colors have no meaning, and run out after eight
- Verdict: ruled out

---

## Revisit Conditions

- If people need more than two levels in a treemap
- If people ask to color the bands of a flow chart

---

Builds on: [0024-export-one-component-per-chart.md](0024-export-one-component-per-chart.md), [0025-use-patterns-and-shapes-with-chart-colors.md](0025-use-patterns-and-shapes-with-chart-colors.md)
