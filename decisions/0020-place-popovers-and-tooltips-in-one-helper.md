# Place popovers and tooltips in one helper

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Popover and Tooltip each worked out their own position. Near an edge, on a narrow screen, or after scrolling, the panel could end up partly or fully outside the window. How should both stay in view?

---

## Considered Options

- One internal helper that measures the trigger and the panel
- The top layer with CSS anchor positioning, as fields do (record 0015)
- A positioning library

---

## Decision Outcome

**Chosen: one internal helper, `packages/components/src/placement/placeByTrigger.ts`.** Both components already measured in JavaScript, so this fixes them in every browser and changes nothing else.

The rules are:

- **Side:** the panel keeps the side you ask for if there is room. If not, it goes to the opposite side. A panel beside its trigger then tries below and above, which is what happens on a phone.
- **Edges:** it moves along the trigger to stay in the window, with the same gap as to the trigger (`spacing-component-sm`). The arrow is hidden if it would miss the trigger.
- **Scrolling and resizing:** the panel is placed again. It never leaves its trigger, so both scroll out of view together.
- **Too big:** if there is no room above or below, the panel covers part of the trigger. A panel taller than the window scrolls with the page.

### Positive Consequences
- Both components follow the same rules, in all browsers
- No new prop, token or dependency

### Negative Consequences
- There are two ways to place things: this one, and the top layer for fields
- An open panel listens for scrolling and resizing

---

## Pros and Cons of the Options

### One internal helper
- Pro: a small change to what is there
- Con: position is still set with inline `top` and `left`

### The top layer
- Pro: the browser does the work, without listeners
- Con: CSS can't say which side was used, and the arrow needs to know
- Con: older browsers would keep the bug
- Verdict: ruled out for now

### A positioning library
- Pro: well tested
- Con: a new dependency for about 100 lines
- Verdict: ruled out

---

## Revisit Conditions

- When every browser we support has anchor positioning, and CSS can tell the arrow which side was used
- If Popover must nest, or needs more placements than four

---

Builds on: [0015-use-top-layer-for-field-popups.md](0015-use-top-layer-for-field-popups.md)
