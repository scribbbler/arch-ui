# Use shared behavior for overlays

**Date:** 2026-12-25
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

Dialog, Modal, Drawer, Sheet and Popover each handled closing on their own. With one overlay above another, a single Escape closed both. Focus was lost when an overlay closed, clicks outside Dialog and Modal did nothing, and long text could not be scrolled with the keyboard. How should overlays share these rules?

---

## Considered Options

- Shared helpers inside the FocusTrap folder, used by each overlay
- Separate logic in each overlay
- The browser's own `<dialog>` element

---

## Decision Outcome

**Chosen: shared helpers inside the FocusTrap folder.** Every overlay already uses FocusTrap, so it knows which overlays are open and in what order.

The rules are:

- **Escape:** only the topmost overlay closes. An overlay stays open if something inside it, such as an open list, has already used the key.
- **Clicks outside:** a click closes only the topmost overlay, and only if that overlay allows it. In Dialog and Modal, the click must also start and end outside the panel.
- **Focus:** when an overlay closes, focus returns to the element that had it before, unless focus has already moved elsewhere.
- **Backdrop:** it lies right below its own panel, so a second overlay also dims the first.
- **Popovers that open on hover:** they also open on keyboard focus. They leave focus on the trigger and have no focus trap, but Tab goes into the panel and back out. They still count as the topmost overlay, so Escape and clicks outside follow the rules above.
- **Scroll areas (Dialog, Modal, Drawer and Sheet):** long content becomes a tab stop only while it is cut off and nothing inside it can take focus.

The helpers are in `overlay.ts` and `ScrollArea.tsx`. They are not exported from the package.

### Positive Consequences
- Overlays behave the same way, and fixes are made in one place
- No new props or dependencies

### Negative Consequences
- A new overlay must use FocusTrap and these helpers to follow the rules
- Popover still has its own Escape listener, so a popover inside another popover is not covered
- A component inside an overlay must call `preventDefault` or `stopPropagation` on an Escape it uses

---

## Pros and Cons of the Options

### Shared helpers
- Pro: works with the current components and their props
- Con: the order of open overlays is kept in a list outside React

### Separate logic in each overlay
- Pro: no shared code
- Con: an overlay cannot tell whether another one is above it
- Verdict: ruled out, because it caused the Escape problem

### The browser's `<dialog>` element
- Pro: the browser handles the top layer, and Escape for the topmost dialog
- Con: changes how every overlay is built and styled
- Verdict: too large a change for these fixes

---

## Revisit Conditions

Reconsider if overlays move to `<dialog>`, or if apps need to build their own overlays with these helpers.
