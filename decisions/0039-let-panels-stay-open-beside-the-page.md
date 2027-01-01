# Let panels stay open while people use the page

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Popover, Dialog, Modal, Drawer and Sheet all block the page. That is right for a question, but not for a filter panel next to a list, or a question in a corner. Apps also couldn't choose what gets focus first, or stop people from losing what they typed. How should every panel offer this in the same way?

---

## Considered Options

- The same optional props on the components we have
- New components, such as a side panel and a corner dialog
- One new base component that apps build on

---

## Decision Outcome

**Chosen: the same optional props on the components we have.** Without them, nothing changes.

**`isBlocking={false}`** lets people use the page.

- There is no backdrop, the page scrolls, and the panel has no `aria-modal`.
- Tab can leave the panel. A popover takes Tab from its trigger, and gives it back at the end. The others are at the end of the page.
- Escape closes it from anywhere, if nothing is open above it. Focus goes back only if it was still inside.
- A popover closes on a press outside, unless `closeOnOutsideClick` is off. The press also does its own work. The others stay open.

**`initialFocus`** takes `'first'` (default), `'panel'`, `'none'` or a ref. `'none'` leaves focus on the page, so it only works without blocking. A blocking panel takes focus itself then.

**`hasUnsavedChanges`** on Modal, Drawer and Sheet asks before closing. Escape, a click outside and the close button in the header all ask. The app's own Cancel button can't be caught, so there is `OverlayCloseButton`, which asks too. The safe answer has focus first.

**`placement`** puts a Dialog or Modal in a corner. On a phone it takes the whole width.

The code is in `packages/components/src/FocusTrap/` and `packages/components/src/OverlayCloseButton/`. It builds on record 0016.

### Positive Consequences
- People learn one set of props for all panels
- Nothing changes for apps that use them now

### Negative Consequences
- Screen readers may ignore a panel that doesn't block when it opens from inside a dialog. Use a blocking one there
- An app that closes a panel by itself skips the question about unsaved changes
- Leaving the site is not covered. The app must use the browser's own warning

---

## Pros and Cons of the Options

### Optional props
- Pro: small, and works with what apps have
- Con: more props on each component

### New components
- Pro: each one stays simple
- Con: people must choose between near twins
- Verdict: ruled out

### One base component
- Pro: the most freedom
- Con: every app would have to get focus and naming right
- Verdict: ruled out

---

## Revisit Conditions

- If overlays move to the browser's `<dialog>` element

---

Builds on: [0016-use-shared-overlay-behavior.md](0016-use-shared-overlay-behavior.md), [0020-place-popovers-and-tooltips-in-one-helper.md](0020-place-popovers-and-tooltips-in-one-helper.md)
