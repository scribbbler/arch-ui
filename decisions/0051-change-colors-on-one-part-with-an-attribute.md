# Change the colors of one part with an attribute

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

`data-theme` and `data-accent` change a whole section, and start its theme again from the linked values (ADR 0017). Two jobs are smaller than a section:

1. **One button in another color.** A page in black needs one blue button, or a purple page one neutral button. With `data-accent` on the button itself, a theme's own corners would be lost on it.
2. **Words on a photo.** A card with a photo behind it uses the dark theme, whose text and main button are a soft gray. That is right for a dark page that people read for hours. On a photo it looks dull. The owner chose black and white for the strongest contrast.

How should a small part get other colors, and keep the rest of its theme?

---

## Considered Options

- Two narrow attributes, made by the token build
- `data-accent` and `data-theme` on the part
- Color rules in each component's stylesheet

---

## Decision Outcome

**Chosen: two narrow attributes, made by the token build.** They sit beside the others in `tokens.css` and only hold colors.

- **`data-own-accent="blue"`** sets the accent of one element. It takes the same names as `data-accent`, and repeats only the tokens that end at an accent. Corners, sizes and fonts stay as they are. Components set it through a prop named `accent`.
- **`data-on-photo`** goes next to `data-theme="dark"`. Main and quiet text, links, icons and button labels become pure white. Status text takes a lighter step. The main button takes the accent's new `photo-fill`: white with black words for the black accent, and the accent's own fill for all others.

`Card` sets `data-on-photo` when it has a `backgroundImage`. The dark layer behind the words stays as it is, so white text has at least 8.5:1 on a white photo.

An accent now has 18 values for light and 18 for dark, because of `photo-fill` and `photo-fill-text`. `accentFromColor` and `createTheme` make them too. A brand accent that was pasted before keeps working: its main button on a photo is white until the two values are added.

### Positive Consequences
- Every component inside a photo card follows, without its own rules
- `accent` can mean the same in every component that takes it

### Negative Consequences
- `tokens.css` grows by about 9 KB before compression
- Quiet text on a photo can't be told apart by color, only by size

---

## Pros and Cons of the Options

### Two narrow attributes
- Pro: only colors change
- Con: two more attributes to know, though components set them for people

### The section attributes on the part
- Pro: nothing new
- Con: resets a theme's own corners and fonts on that part
- Verdict: ruled out

### Rules in each component
- Pro: no new attributes
- Con: a brand accent has no rule, and each new component must remember photos
- Verdict: ruled out

---

## Revisit Conditions

- If the soft gray of the dark theme itself becomes white

---

Builds on: [0017-build-the-component-token-layer.md](0017-build-the-component-token-layer.md), [0042-let-people-bring-their-own-colors.md](0042-let-people-bring-their-own-colors.md)
