# Build cards from four parts

**Date:** 2026-12-28
**Status:** Proposed
**Deciders:** Project owner

---

## Context and Problem Statement

A card can hold almost anything: a reminder, an amount with a list, progress toward a goal, a video, a row of smaller cards. Today `Card` has a header, a body, a footer and a picture, but no fixed order in the header, no loading or selected state, and a card that people press can't have a button of its own.

A prop for every layout would never end. How does one Card carry all of them?

---

## Considered Options

- Four parts that people put in any order
- A `layout` prop with ready-made cards
- A component for every kind of card

---

## Decision Outcome

**Chosen: four parts that people put in any order.** The order in the code is the layout. The names that we have stay.

| Part | What goes in |
|---|---|
| `CardHeader` | Small line, logo, heading, amount, paragraph and a badge. They are props, so their order is always the same |
| `CardBody` | Anything. Card never looks at it |
| `CardFooter` | Buttons: at the start, in the center or full width |
| `CardMedia` | A picture, a video, a map or a carousel, between any of the others |

- **Space:** Card puts the space between parts. An empty part or a layer that is left out takes none.
- **Width:** A card is as wide as its place. Its parts wrap when they get too narrow. Card is not a query container: that would take away its own width, and a card in a row would shrink to nothing.
- **Long text:** The small line gets one line and the heading four. An amount is never cut, because people need the whole number.
- **Pressing the whole card:** The heading of `CardHeader` holds the link or the button, and its area covers the card. Everything else that can be pressed lies above it. So nothing is nested, and each control is a stop of its own. A card without a `CardHeader` gets the link before its content, named by all its words.
- **Picture behind:** `backgroundImage` stays. It is not a part, because all parts lie on it.
- **Selected:** `isSelected` says that the button of the card is pressed. For choosing exactly one of a few, `TileGroup` has real radio buttons.
- **Loading:** `isLoading` turns every part into a shape. A layer of the header can be `true` when its content isn't known yet.
- **Feed:** `CardFeed` is new. Cards next to each other need lines between them and a grid, and no single card can know that. It looks at its own width. For cards with a box, `Grid` is enough. A card with colors of its own, or a picture behind it, keeps its background there, because its words need it.
- **Own colors:** The parts of the card take the color of the words, and so do the texts, links, lists, lines, progress bars and buttons that lie directly in a part. The rows of such a list count as a part for texts, links and buttons, and so does media without a picture. The main button has the two colors the other way around. Everything deeper keeps the colors of the theme.
  - The first version set tokens for everything in the card. Then a plain card, a `Box` or an `Alert` inside got white words on its own white background. The other way out was that each surface sets the tokens back. But components that people write themselves wouldn't know that, so their words could still disappear. Now nothing is set on the card or its parts, so nothing can reach a background it doesn't know.
  - A part learns from React that its card has colors. A card inside a card is a new start.
  - The stylesheet names each place with its full path. It is long, but a shorter selector would also reach what is deeper.
  - A row takes the color from the words around it. So a row with a background and a text color of its own keeps both. We can't see a background without a text color, and the page says so. A main button and the ring of the focus have an edge in the background of the card, so they show in such a row too.
  - The price: a text in a `Stack` or in a box of your own keeps the theme too, as it did before.
  - A `Box` with a background but without a color keeps the text color of the theme, in the places where the words take the color of the card. A value that only this rule reads comes down to it, so it works at any depth. It stops at a card or a box with a color of its own.
  - The lines for focus and selected go inside the edge, so they show on any page. They have the background of the card on both sides, so they show on a picture.
  - `apps/storybook/visual-tests/card-own-colors.spec.ts` measures the contrast in a browser. It has a CI job of its own that has to pass, and it names a new component with a background that nobody added.

### Positive Consequences
- New content never needs a new prop
- One card works in a carousel, a grid, a side panel and a feed

### Negative Consequences
- With `clickable`, the link is inside the card and no longer the card itself
- Text on a card that people press can't be selected
- `CardMedia` is a box around the picture now

---

## Pros and Cons of the Options

### Four parts in any order
- Pro: Every layout, without extra styles
- Con: People can also build a bad card. The page shows good ones

### A `layout` prop
- Pro: Fewer choices
- Con: Every new idea needs a new value
- Verdict: Ruled out.

### A component for every kind
- Con: The same parts again and again, and a gap for the next kind
- Verdict: Ruled out.

---

## Revisit Conditions

- People often need two headers in one card
- Browsers let a query container keep the width of its content
