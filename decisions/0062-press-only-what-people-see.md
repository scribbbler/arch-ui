# Press only what people see

**Date:** 2026-12-27
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

Small controls had an unseen layer that made them 44px tall to press. It lay over whatever came before it on the page. Two checkboxes of 24px without space between them covered each other by 10px, so a press on the lower part of one row ticked the next. In a compact table, the checkbox and the small buttons of a row took presses from the row above.

CSS can't tell what is next to a control. How large should the area to press be?

---

## Considered Options

- Only what people see, and more only where the component knows what is around it
- 44px everywhere, and tell people to add space
- Work out in JavaScript which control is closest to a press

---

## Decision Outcome

**Chosen: only what people see, and more only where the component knows what is around it.**

- **`Button`, `Checkbox`, `CheckboxV2`, `Radio`, `RadioV2`, `Toggle` and the thumbs of `AiFeedback` have no unseen area.** They are at least 24px tall, the smallest target in WCAG 2.2 (AA).
- **In a group, the space between two choices belongs to them**, half each. Nothing reaches outside the group.
- **In a `DataTable`, the whole cell of a checkbox can be pressed.**
- **A close button in a message or a dialog still has an area of up to 44px.** It ends before the parts beside it.
- **On a map, areas stay 44px.** The app picks the places, so they can overlap when places are closer than about 30px. The page tells people to show a list too.

### Positive Consequences
- A press always reaches the control people see, with any space around it.
- Apps don't need to know about a layer they can't see.

### Negative Consequences
- Small buttons and single choices are harder to hit with a finger. Phones help, because their browsers pick the closest control. For touch, use `default` buttons or larger.
- `docs/accessibility-guidelines.md` asked for 44px for every control. It now asks for 24px, and 44px for the main actions.

---

## Pros and Cons of the Options

### Only what people see
- Pro: right with any space, in any app
- Con: smaller areas for a finger

### 44px everywhere
- Pro: easy to hit when there is space
- Con: wrong without it, and nobody can see why
- Verdict: a press on the wrong row is worse than a missed one

### JavaScript
- Pro: could give the best area in every place
- Con: hover and pressed looks, the cursor and screen readers would still use the browser's answer
- Verdict: too much for this

---

## Revisit Conditions

If browsers get a way to make an area larger only where nothing else is, or if tests with people show that they miss small controls on phones.

---
