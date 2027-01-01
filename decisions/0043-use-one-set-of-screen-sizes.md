# Use one set of screen sizes for props

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

People arrange a page once and want it to work on a phone, a tablet and a wide screen. So layout props need a different value for each screen size.

Only Grid could do that, for its columns, with the names `sm`, `md`, `lg` and `xl`. Those names didn't match the breakpoint tokens: `md` was 768px, while `breakpoint-medium` is 600px. And it didn't work: Grid asked how wide its container is, but an element can't be its own container, so without another one around it the columns never changed.

Which names and sizes should every component use, and what do they measure?

---

## Considered Options

**Names**
- The names of the breakpoint tokens
- The first names from Grid
- New tokens, such as phone, tablet and desktop

**What is measured**
- The container if there is one, or else the screen
- Always the screen
- Always a container

---

## Decision Outcome

**Chosen: the names of the breakpoint tokens, measured on the nearest container, or else on the screen.**

| Name | From | Token |
|---|---|---|
| `base` | 0 | |
| `small` | 480px | `breakpoint-small` |
| `medium` | 600px | `breakpoint-medium` |
| `large` | 768px | `breakpoint-large` |
| `xlarge` | 1024px | `breakpoint-xlarge` |
| `xxlarge` | 1280px | `breakpoint-xxlarge` |

- **No new breakpoint and no changed one.** The five widths were already there.
- **A value counts from its size up**, until the next one: `{ base: 1, medium: 2, xlarge: 4 }`. Below the first one, the normal value of the prop counts.
- **The type is `Responsive<T>`.** A prop that took one value still does. Components don't invent other shapes.
- **`Box isContainer`** makes things inside follow the width of that box. Use it for a side panel, a dialog, or anything that is much narrower than the screen.
- **It is all CSS.** `responsive/responsive.css` has one switch for each size, and `responsive.ts` writes all values of a prop into one custom property. No script measures the window, so a page from a server is right at once. A new prop needs no new CSS rule.
- **Grid still takes `sm`, `md`, `lg` and `xl`.** They mean 480, 768, 1024 and 1280px, as before. New code uses the new names.
- **Order is only visual.** Props that move things say so in their description. Screen readers and Tab follow the code.

### Positive Consequences
- One word means one width, in tokens, in stylesheets and in props
- The columns of Grid now really change

### Negative Consequences
- Grid is no longer a container itself. A Grid inside a Grid follows the screen, unless there is a `Box isContainer` around it
- The style of an element with several sizes is long to read in the browser's tools
- `medium` starts at 600px, which some people know as "small" from other systems

---

## Pros and Cons of the Options

### New tokens with device names
- Pro: easy to imagine
- Con: a "tablet" can be narrower than a phone on its side, and a window can have any width
- Verdict: ruled out

### Always the screen
- Pro: simple
- Con: wrong inside a panel or a dialog
- Verdict: ruled out

### Always a container
- Pro: always right for the space there is
- Con: people have to add a container first, and nothing happens if they forget
- Verdict: ruled out. This is what went wrong in Grid

---

## Revisit Conditions

- When people ask for another width. It then becomes a breakpoint token first
