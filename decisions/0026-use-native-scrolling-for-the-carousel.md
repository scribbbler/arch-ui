# Use native scrolling for the carousel

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A carousel shows a row of cards or pictures that is wider than the screen. People swipe it, scroll it, press buttons, or reach the items with Tab. It has to work with all of these, in both reading directions, and when the row changes size.

Many carousels move the items with code. They then have to rebuild swiping, keyboard use and right-to-left, and often get one of them wrong. How should our carousel move?

---

## Considered Options

- The browser scrolls, and stops at each item with CSS scroll snapping
- Our code moves the items with a transform
- A carousel library

---

## Decision Outcome

**Chosen: the browser scrolls.** Swiping, trackpads, momentum and right-to-left then work as people know them, and the row works before any code has loaded.

The rules are:

- **Buttons:** previous and next come before the items. They move by as many items as fit, so nothing is skipped. At the end the button stays focused and says it is unavailable.
- **Next item peeks in:** `carousel-peek` sets how much. If everything fits, nothing peeks and the buttons go away.
- **Item width follows the carousel, not the window.** Container queries pick how many fit, so it also works in a narrow column, and on a server.
- **Out of view means out of reach:** those items are `inert`. An item that peeks in can be reached with Tab and moves into view. An item with focus is never made inert.
- **It never moves by itself.** There is no prop for it.
- **`index` is the first item in view.** It is reported after the row stops, not while it moves. If the app keeps the old `index`, the row goes back.

One inline custom property, `--superui-carousel-count`, passes the number of items to the stylesheet. SideNavigation does the same with its level.

### Positive Consequences
- Little code, no dependency, and one way to move for every kind of input
- Reduced motion needs one line of CSS

### Negative Consequences
- We can't choose how fast the row slides. The browser does
- Text in items out of view can't be found with the browser's search on the page
- The last items share one stop, so `index` often doesn't reach the last number

---

## Pros and Cons of the Options

### The browser scrolls
- Pro: touch, trackpad and keyboard work as everywhere else
- Con: older Safari has no `scrollend`, so there we wait until scrolling has been quiet for `motion-semantic-delay-short`

### Our code moves the items
- Pro: full control over the movement
- Con: swiping, momentum and right-to-left have to be rebuilt
- Verdict: ruled out

### A library
- Pro: well tested
- Con: a new dependency that brings its own look and words
- Verdict: ruled out

---

## Revisit Conditions

- When CSS can draw the buttons and mark items out of view in every browser we support
- If we need a row that goes around in a circle
