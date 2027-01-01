# Let people bring their own colors and photos

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

A theme sets the colors of a whole page or section. Sometimes only one thing needs its own color: a tag for each glaze, a card for a guest teacher, one button in a partner's color. And some things sit on a photo or a map, where a quiet button can't be read.

Today people solve this with their own CSS, which breaks hover, disabled and high contrast looks, and nobody checks if the text can be read. How should components take a one-off color, and stay readable on a picture?

---

## Considered Options

- A `colors` prop with a background and a text color, and a `hasBackground` prop for pictures
- One color, and the component works out the text
- More kinds, such as "light" and "dark"
- Only documented CSS variables

---

## Decision Outcome

**Chosen: a `colors` prop with both colors, and `hasBackground` for pictures.**

- **`colors={{ background, text }}`** works the same in Button, Tag, Card and MessageCard. Both are required, so one never stands without the other. Any CSS color works, and so does a token.
- **The two values are the only inline style.** They are written as `--superui-own-background` and `--superui-own-text` on the element. They are data, like the share of a progress bar. All rules that use them stay in the stylesheet.
- **States still work.** Hover and pressed add a thin layer of the text color. Disabled and high contrast looks win over own colors. A selected button gets a ring, because its fill has to stay.
- **Hard to read text is reported.** In development, the console says so when the contrast is under 4.5:1, once for each pair. It reads the colors from the page, so themes and tokens count. Production does nothing.
- **`hasBackground`** gives things that sit on a photo or a map a solid background from the theme, with a soft shadow. The words are on that background, not on the picture, so their contrast is always the tested one. ProgressCircle already has this prop.
- **Text straight on a picture**, as on a card, gets a dark layer in between that is strong enough for white text on a white photo.

For a brand color on every button, the accent of the theme is still the right place.

### Positive Consequences
- One way to do it in every component
- Mistakes show up while building, not in front of people

### Negative Consequences
- People have to choose a text color
- A color name, or a color the check can't read, isn't checked
- An own color stays the same in light and dark, unless it is a token

---

## Pros and Cons of the Options

### Both colors
- Pro: works with any color format and on a server
- Con: one more value to choose

### One color, and we work out the text
- Pro: less to choose
- Con: can't be done for tokens or names before the page is drawn, so the text would flash
- Verdict: ruled out for now

### More kinds
- Pro: nothing to choose
- Con: never the color people need
- Verdict: ruled out

### Only CSS variables
- Pro: no new prop
- Con: hard to find, not typed, and nothing is checked
- Verdict: ruled out

---

## Revisit Conditions

- When every browser we support has the CSS function `contrast-color()`, the text color could become optional
