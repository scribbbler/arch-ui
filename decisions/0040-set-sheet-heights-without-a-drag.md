# Set sheet heights without needing a drag

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A sheet showed a handle that did nothing. People expect to pull it up for more, and to push it down to close. Not everyone can drag, and WCAG 2.5.7 asks for another way. How should a sheet change its height?

---

## Considered Options

- Three named heights, with a handle that is also a button
- Any height, as a number or a list of percentages
- The browser's own scroll snapping

---

## Decision Outcome

**Chosen: three named heights, with a handle that is also a button.** Without `heights` and `closeOnSwipe`, a sheet works as before.

- **Heights:** `small`, `medium` and `large` are 30%, 55% and 85% of the screen, in tokens. An app chooses which ones a sheet has.
- **Without a drag:** a press on the handle goes to the next height, and from the highest back to the lowest. The up and down arrows, Home and End work too. A screen reader says the new height. The close button is always there.
- **Dragging:** the handle and the header can be dragged with a finger, a pen or a mouse. The content can't, because there a drag scrolls. The sheet stops at the closest height, and a flick counts further than it went.
- **Closing by swipe** is off unless the app sets `closeOnSwipe`. It asks first when there are unsaved changes.
- **Wide screens:** from 600px, `wideLayout` can show the sheet in the center or at the side. It has no handle there, so nothing to drag.

**An inline style while dragging.** The height under the finger is measured, so it can't be a token. `Sheet` sets `block-size` and `transform` inline during the drag only. When people let go, a class sets the height again.

**Added later (2026-12-26): two more names, and sizes of the app's own.** `xlarge` (95%) and `full` go over the header of the page. `heightSizes` changes what a name means, such as `{ small: '12rem' }`. The names stay, so a screen reader still has something to say.

### Positive Consequences
- Dragging is an extra, never the only way
- Names can be translated and spoken, and one token changes a height everywhere

### Negative Consequences
- An app can't have a sixth height
- People can't pull the sheet up from its content, as some phone apps allow

---

## Pros and Cons of the Options

### Three named heights
- Pro: easy to choose, and the same in every app
- Con: less freedom

### Any height
- Pro: fits every design
- Con: nobody can say what "43%" is, so a screen reader has nothing useful to say
- Verdict: ruled out

### Scroll snapping
- Pro: the browser moves the sheet
- Con: the sheet and its content then scroll in one box, which is confusing with a keyboard
- Verdict: ruled out

---

## Revisit Conditions

- If people ask to pull the sheet from its content

---

Builds on: [0016-use-shared-overlay-behavior.md](0016-use-shared-overlay-behavior.md), [0039-let-panels-stay-open-beside-the-page.md](0039-let-panels-stay-open-beside-the-page.md)
