# Float one button over the page

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Some screens have one thing people do again and again while they scroll: write a note, add a firing, find themselves on a map. A button that floats in a corner keeps it in reach. It also covers what is under it, can land under a phone's home bar, and is easy to miss with a keyboard. How should Super UI offer it?

---

## Considered Options

- A `FloatingButton` of its own, built on `Button`
- A `floating` prop on `Button`
- A page layout with a slot for it

---

## Decision Outcome

**Chosen: a `FloatingButton` of its own, built on `Button`.** `Button` brings loading, disabled, links and high contrast. The rules are:

- **A name is required.** `label` is always given. It is spoken when only the icon shows, and written when `showLabel` is on. So there is no icon-only button without a name.
- **Three colors.** `primary` is black in light and white in dark, whatever the accent is. `neutral` has the color of the page. `accent` follows the theme, or takes a name through `accent`, as in `Button` (ADR 0051).
- **Five sizes**, 40 to 80px. The usual one is 56px.
- **Solid or see-through.** `isSeeThrough` uses the medium surface of ADR 0050 for `neutral`. The other two show 20% and 10% of what is behind them. Accent starts from its darkest step, because white words on a lighter one can't be read over a white picture.
- **It sits in a corner of the window**, 16px from the edges or outside the phone's safe area, whichever is more. `within="parent"` uses the nearest positioned box instead, such as a map. `corner="none"` leaves placing to the app.
- **It stays where it is written.** It isn't moved to the end of the document, so the app decides when Tab reaches it. Our docs say to put it before the content that it adds to.
- **It lies under dialogs, menus and messages**, and above sticky headers' content.

### Positive Consequences
- Nothing to learn for people who know `Button`
- A missing name is a type error, not a silent one

### Negative Consequences
- It can cover the end of a list. The page needs free space below, and the docs say how much
- It doesn't know about a bottom bar. Put it in the content above the bar with `within="parent"`

---

## Pros and Cons of the Options

### A component of its own
- Pro: its own sizes, colors and place, without more props on `Button`
- Con: one more component

### A prop on Button
- Pro: smallest
- Con: most kinds and shapes of `Button` make no sense when floating
- Verdict: ruled out

### A slot in a page layout
- Pro: the layout could leave room for it
- Con: only helps apps that use that layout, and not maps
- Verdict: ruled out

---

## Revisit Conditions

- If people ask for a menu of several actions that opens from it

---

Builds on: [0050-use-three-see-through-surfaces.md](0050-use-three-see-through-surfaces.md), [0051-change-colors-on-one-part-with-an-attribute.md](0051-change-colors-on-one-part-with-an-attribute.md)
