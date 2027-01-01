# Draw only the rows near the screen

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A browser slows down when it draws thousands of rows with buttons and checkboxes in them. The usual answer is to draw only the rows people see. That can break things people count on: Tab, screen readers, print, and a view that stays still. How do we keep long lists and tables fast without that?

---

## Considered Options

- Our own hook, which draws the rows near the screen
- A windowing library
- The CSS property `content-visibility`
- Pages only

---

## Decision Outcome

**Chosen: our own hook, `useWindowing`.** It lives in `packages/components/src/windowing/`. `DataTable` uses it by itself for a long table with a height. Pages stay the first choice, because they are simple for everyone.

The rules are:

- **It returns parts:** items to draw, and gaps for the rest. So it works with a real `<ul>` or `<tbody>`, without moving rows around with CSS.
- **Fixed or changing sizes.** With one size it never measures. With `hasChangingSizes` it measures what it draws, and uses the average as the guess for the rest.
- **What people read stays in place** when a row above it turns out taller, or when the frame gets narrower.
- **The item with focus stays drawn,** with one on each side. Focus is never lost by scrolling, and Tab goes on from there.
- **Each item says its place** in the whole list to a screen reader.
- **Print draws everything,** and a list of 20 or fewer is always drawn whole.
- **On a server** it draws the first 20.

### Positive Consequences
- 10,000 rows cost about as much as 30
- No new dependency
- Lists of our own, such as a long menu, can use it later

### Negative Consequences
- Find in the browser misses rows that are not drawn. A long list needs a search field
- A screen reader can only jump through the rows that are drawn
- Browsers can't make an element taller than about 16 to 33 million pixels. That is roughly 400,000 rows
- The sums are redone when a size changes. That takes about a millisecond for 100,000 rows

---

## Pros and Cons of the Options

### Our own hook
- Pro: small, and it treats focus and print the way we want
- Con: we maintain it

### A library
- Pro: tested by many people
- Con: a new dependency, and we would still have to add focus and print ourselves

### content-visibility
- Pro: find in the browser works
- Con: it has no effect on table rows, and React still has to build every row

### Pages only
- Pro: nothing to build
- Con: some people need to scroll through a long log or price list
