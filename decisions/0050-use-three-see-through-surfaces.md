# Use three see-through surfaces that stay readable on anything

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A button or a bar that floats over a map or a photo can let some of it show through. That feels lighter than a solid box. But nobody knows what will be behind it: a white wall, a night sky, or a busy crowd. Most see-through looks work on the picture they were designed with, and fail on the next one. How should Super UI offer see-through surfaces, and keep the words on them readable?

---

## Considered Options

- Three set strengths, tested over the whitest and the blackest picture
- Any strength, as a number
- A strength that follows the picture

---

## Decision Outcome

**Chosen: three set strengths, tested over the whitest and the blackest picture.**

| Token | Light | Dark | What fits on it |
|---|---|---|---|
| `color-surface-translucent-thin` | white, 60% | black, 75% | An icon, or a few words in the main text color |
| `color-surface-translucent-medium` | white, 75% | black, 85% | A button with words |
| `color-surface-translucent-thick` | white, 90% | black, 90% | Quiet text too, or several lines |

- **The numbers hold for every picture.** A see-through layer is never darker than over pure black, and never lighter than over pure white. Main text has at least 7:1 at both ends on all three. Quiet text has 4.5:1, only on `thick`. `check-contrast.mjs` fails when a change breaks this.
- **Blur is only for calm.** `size-blur-surface` softens a busy picture, so letters don't mix with its lines. The contrast doesn't depend on it, because some browsers and slow devices leave it out.
- **Dark uses black, not the dark page color**, and needs stronger layers, because its text is light gray and white pictures are hard to dim.
- **People can switch it off.** With "reduce transparency" on, or in high contrast mode, the surface becomes solid.
- **Main and accent colors** aren't surfaces. Where a component shows them see-through, it uses its own fill at `opacity-strong` (80%) or `opacity-dense` (90%), and tests its text the same way.

### Positive Consequences
- Any picture works, without checking it first
- One place to change how strong the effect is

### Negative Consequences
- The effect is milder than in some apps, above all in dark
- Accent and status colors are not allowed as text on these surfaces

---

## Pros and Cons of the Options

### Three set strengths
- Pro: easy to choose, and tested once for everybody
- Con: less freedom

### Any strength
- Pro: fits every design
- Con: most values below 60% can't be read on some picture
- Verdict: ruled out

### A strength that follows the picture
- Pro: as clear as possible on every picture
- Con: needs the pixels of the picture, which maps and other sites don't share, and it flickers while a map moves
- Verdict: ruled out

---

## Revisit Conditions

- If people ask for text in an accent color on a see-through surface

---

Builds on: [0002-use-three-layer-token-architecture.md](0002-use-three-layer-token-architecture.md), [0042-let-people-bring-their-own-colors.md](0042-let-people-bring-their-own-colors.md)
