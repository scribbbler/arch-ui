# Let people use the page during a tour

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A tour explains parts of a page in a few steps, in a small panel next to each part. Popover looks like the obvious base, but it is modal: it covers the page, keeps focus inside, and closes with a click outside. People learn best when they can try the part that a step is about. How should a tour sit on the page?

---

## Considered Options

- A panel that doesn't block the page
- A Popover for each step
- A panel over a dimmed page, with a hole for the part it is about

---

## Decision Outcome

**Chosen: a panel that doesn't block the page.** `Tour` shares the pieces under Popover, not Popover itself: `Portal`, `placement/placeByTrigger` (ADR 0020) and the overlay order in `FocusTrap` (ADR 0016).

The rules are:

- **Not modal.** The panel has `role="dialog"` without `aria-modal`. The page can be read, pressed and scrolled. A press on the page doesn't end the tour.
- **Focus moves to the panel** at each step, and back to where it was at the end.
- **Tab goes on to the part** that the step is about. Shift+Tab from there goes back to the panel.
- **Escape ends the tour**, unless something above it is open. Then that closes first.
- **A ring marks the part.** It lets presses through and is hidden from screen readers.
- **A missing part is not an error.** The step then shows in the middle of the window.
- **The app remembers.** `onClose` says if people finished or skipped, and if they ticked "Don't show again". Super UI stores nothing.

**Added later (2026-12-26): a tour can block the page.** With `isBlocking`, everything but the part gets darker, the panel is modal, and Tab stays inside. The owner asked for every kind of guided help. It is off by default, for the reasons on this page.

### Positive Consequences
- People can try things while they read
- Popover stays as it is

### Negative Consequences
- Something that opens during a tour can cover the panel
- A tour can't point at something in an open dialog, because screen readers may ignore everything outside the dialog

---

## Pros and Cons of the Options

### A panel that doesn't block the page
- Pro: people can use the part while they read about it
- Con: needs its own Tab handling

### A Popover for each step
- Pro: least code
- Con: covers the page, so nobody can try anything
- Con: needs one trigger for each step, wrapped in the app's code
- Verdict: ruled out

### A dimmed page with a hole
- Pro: hard to miss
- Con: looks as if the page is locked, or does lock it
- Verdict: ruled out at first. It is an option now, see above

---

## Revisit Conditions

- When a product needs a tour inside a dialog
- When Popover gets a mode that isn't modal
