# Give badges a place, without drawings

**Date:** 2026-12-28
**Status:** Proposed
**Deciders:** Project owner

---

## Context and Problem Statement

A message, a card, an empty state and a dialog can each show a badge: a small flat picture of one thing. Each place needs its own size and space around it. The owner approves every drawing before it is used, and none is approved yet.

How should components show badges before there is a set of our own?

---

## Considered Options

- A place in each component that takes any SVG or image
- Ship a set of drawings with the components
- Wait until the drawings are approved

---

## Decision Outcome

**Chosen: a place in each component that takes any SVG or image.** The prop is called `illustration` everywhere, because `Badge` already is the count on an icon.

| Component | Size |
|---|---|
| Alert, Banner | 40px, in the middle beside the text |
| Card | 56px, at the end of the header |
| Empty state | 64px, or 48px when small |
| Dialog | 56, 64 or 80px |

- The picture is decorative, so screen readers skip it. One with an `alt` or `aria-label` of its own is read out.
- On the strong look of a message it keeps its own colors, and gets a thin edge in the color of the text, whatever its shape is.
- In Alert and Banner the icon stays the default. A badge, such as one for the status, is for a message that stands alone and should be noticed. One place has only icons or only badges.
- No component has a drawing built in. Without a badge, Alert and Banner show their icon, and an empty state shows only its words and buttons.
- The icons of Alert and Banner are black now, or light in dark mode. Only the background carries the color of the status.

### Positive Consequences
- Apps can use their own drawings today
- Our own set can come later without a change to these components

### Negative Consequences
- An empty state looks plain until an app brings a picture
- The icons for information and for a problem are both round. Without their color, only the sign inside tells them apart

---

## Pros and Cons of the Options

### A place in each component
- Pro: Sizes, space and dark backgrounds are right for any picture
- Con: Apps have to bring the picture

### Ship a set of drawings
- Pro: Works at once
- Con: Drawings and names become a promise before they are approved
- Verdict: Later, with a decision of its own.

### Wait
- Con: The components keep their old look for something that may take long
- Verdict: Ruled out.

---

## Open Question

Should a problem have an octagon instead of a circle? `ReportIcon` is one, with an exclamation mark, and nobody would mix it up with the round icon for information. The circle stays for now.

---

## Revisit Conditions

- The owner approves a set of drawings
- A component needs a badge at another size
