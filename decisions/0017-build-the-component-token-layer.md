# Build the component token layer, with accent and density settings

**Date:** 2026-12-25
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

Record 0002 chose three token layers: primitive, semantic and component. The third was never built, so stylesheets reach for raw scale steps: 1,557 places in 87 of 97 component folders use one, or a typed value. Corners, spacing and dark mode can't be tuned in one place.

Record 0002 also leaves some things open: when a component token should exist, how dark mode, density and a chosen accent colour fit in, and what happens when the palette is rewritten later in OKLCH.

How should we build the third layer so the whole look can be tuned from the tokens?

---

## Considered Options

- Component tokens only where a component needs its own setting, with accent and density as attributes
- A component token for every property of every component
- No component layer, only a larger semantic layer

---

## Decision Outcome

**Chosen: component tokens only where needed, with accent and density as attributes.** It gives one place to tune the look without hundreds of names that only repeat another name.

### Rules for the layers

1. Primitives hold raw values. Nothing else does, including see-through colours.
2. A semantic token may point to a primitive or to another semantic token.
3. A component token points to a semantic token, never to a primitive.
4. Add a component token when a component needs a setting of its own, such as `button-radius`. If it would only repeat a semantic name, use the semantic token. Fields share `color-field-*` for this reason.
5. A stylesheet uses its own component's tokens or semantic tokens. `scripts/check-tokens.mjs` fails anything else, in stylesheets and in component code.
6. CSS can't read a token inside `@media` or `@container`, so the size is written there as a number. It must be one of the six in `primitive/breakpoint.json`, and `check-tokens.mjs` fails any other. Write queries as `(width < 600px)` and `(width >= 600px)`, so 599 is never needed. That needs Safari 16.4 or later.
7. New names use full words (record 0010). `docs/token-naming.md` still lists `sm`, `md` and `lg`, and needs updating.
8. A value that is right without a token needs a written reason in `scripts/token-check/`.
9. A semantic size, time, shadow or font follows its primitive with `var()`, so changing `spacing-12` or `radius-md` still changes components. Colours don't: a brand changes the semantic colour.
10. When a component moves, a size may shift by 4px or less to the nearest step. A larger shift keeps today's size through its own token.

### Theme, accent and density

Each is one attribute, on `<html>` or on any section:

```html
<html data-theme="dark" data-accent="purple" data-density="compact">
```

They nest in any order. To make that work, the build repeats every token that points to another token wherever one of these attributes is set.

`ThemeProvider` takes `accent` and `density`, and always writes `data-theme`, for light too. Without it, a font or corner set for one section doesn't reach its components (tested). `Portal` copies the three attributes and the theme's own values, so dialogs and menus opened from a section keep its look.

### Accent

Black is the default, and turns light grey in dark mode, as in Base. Blue, purple, magenta, teal and green are also offered.

| Follows the accent | Never changes |
|---|---|
| Main buttons | Page, card and field backgrounds |
| Checked and selected controls | Body text |
| Active tabs and navigation | Borders and dividers |
| Links (not visited ones) | Secondary and quiet buttons |
| Progress bars and sliders | Success, warning, danger and info |
| Focus rings, and the outline of a field while typing | Delete buttons |

Coloured accents fill with step 600 and white text, in light and in dark. Text and links use step 600 in light and 400 in dark. On a grey or tinted background they use 700 and 300, because 600 falls below 4.5:1 there.

For dark fills I compared steps 400, 500 and 600 side by side. Step 600 looks the same as light. Steps 400 and 500 need black text and look like different colours.

Each accent sets 16 values for light and 16 for dark: the fill, its text, its two see-through layers, and two solid steps for buttons people style themselves; the checked-control colour and its two steps; a soft background and its text; three link colours; the outline; and the focus ring.

- **Red and orange are not offered.** Both sit too close to the delete button.
- **Green is offered.** It is the success colour too, so success messages must always have an icon and words.
- **Delete buttons** are always red, and carry a delete icon and a clear verb such as "Delete draft".

**Your own brand colour:** `packages/tokens/scripts/accent-from-color.mjs` turns one colour into the 32 values. Your exact colour is always the fill, with white text if that passes 4.5:1 and black if not. Paste the result under `[data-accent="brand"]`. In React, `createTheme({ primitives: { primaryColor } })` does the same with the same code, which the tokens package exports as `@superuikit/tokens/accent`. For this the components package depends on the tokens package. The colour holds in nested sections, because they pick from the light and dark values. Set semantic tokens for a brand, not component tokens: component tokens are reset inside nested sections.

### Corners

Corners keep today's sizes: 4, 8 and 12px, plus full. They are set in `radius-component-sm`, `-md`, `-lg` and `-full`. Each component points to the step it uses today. The few that used 16 or 2px move to the nearest step, listed below under "What moves".

### States

- States follow Base Web 18.2.0. The mapping is below under "Button states".
- Hover and pressed on buttons, rows and cards are see-through layers over the fill: `color-background-hover`, `color-background-active`, and `color-accent-layer-*` on main buttons.
- Checked controls change to the next solid step instead.
- The focus ring follows the accent. With the black accent it is blue, as in Base.
- A field shows a thick outline of its own while someone types in it, in `color-field-border-typing`. It follows the accent, or stays red or green. Reached with Tab, it keeps its thin outline and gets the same ring as a button. Base turns the outline black in both cases. Record 0019 covers how the two are told apart.
- A button's spinner takes the button's text colour, with a faint ring of the same colour. Base uses blue on every button. The ring is the text colour at `opacity-faint`, so it needs no `color-mix()`.
- Some of Base's dark states miss our contrast targets. We keep them, and the contrast script holds the lowest contrast each may have, so none can get worse unnoticed. The nearest step that passes is below.
- High contrast mode removes fills. A state that shows only as a fill, such as a radio's dot or a slider's value, is then drawn in the text colour with `currentColor`.
- Also in high contrast mode, what is chosen takes the system colours `Highlight` and `HighlightText`, and what is disabled takes `GrayText`. The browser would replace a token there, so the token checker accepts system colours inside `@media (forced-colors: active)`, and nowhere else. Any other fixed colour still fails there.

### Colour

- The palette stays Base's (MIT, credited in `THIRD-PARTY-NOTICES.md`), with its dark greys added.
- Text and coloured accents need 4.5:1. Main text and black main buttons need 7:1. Icons, control outlines and focus rings need 3:1.
- Two exceptions: the light outline of a field at rest (1.7:1, the owner's choice) and disabled items.

### Later: OKLCH

The palette will be rewritten in OKLCH and evened out after every component has moved. Only `primitive/color.json` changes. A trial build passed with no other change. The token JSON always carries a `hex` for Figma and other tools.

`oklch()` needs Chrome or Edge 111, Firefox 113, or Safari 15.4 (MDN, checked 25 December 2026).

### Positive Consequences
- Corners, density, accent and field style each change in one place.
- Someone can recolour one section without touching a component.
- CI can stop fixed values from coming back.

### Negative Consequences
- 988 token names instead of 413.
- The CSS file is larger, because linked tokens repeat for each attribute.
- Values and alias chains change, so this is a breaking release.
- Style tests that name old tokens, and every visual baseline, must be updated.

---

## Pros and Cons of the Options

### Component tokens only where needed
- Pro: each name does something
- Pro: shared looks, such as fields, change together
- Con: people must learn when to use a semantic token directly

### A component token for every property
- Pro: one simple rule
- Con: thousands of names, most of them repeats
- Verdict: ruled out. `docs/token-naming.md` already says to skip a token that only repeats another

### No component layer
- Pro: fewest names
- Con: you can't change one component without changing others
- Verdict: ruled out. It goes against record 0002

---

## Revisit Conditions

- A component needs a value that no semantic token can give.
- An accent can't meet the contrast targets after the OKLCH change.
- We must support a browser without `oklch()`.
- CSS lets `@media` read tokens in every browser we support.

---

## Reference

### What moves

- Card, MessageCard, PageControl and round list items go from 16 to 12px corners.
- Link and Breadcrumbs focus corners go from 2 to 4px.
- Large ProgressBars get fully round ends.
- The Spinner turns once in 800ms instead of 300ms.

### Button states

| Button | Fill at rest, light / dark | Text, light / dark | Hover | Pressed |
|---|---|---|---|---|
| Primary, black | black / gray-dark-800 | white / black | +10% white / +4% black | +20% white / +8% black |
| Primary, any other accent | step 600 / step 600 | white / white | +4% black / +10% white | +8% black / +15% white |
| Secondary | gray-50 / gray-dark-100 | black / gray-dark-900 | +4% black / +10% white | +8% black / +15% white |
| Tertiary | none | black / gray-dark-900 | as secondary | as secondary |
| Delete | red-600 / red-600 | white / white | as secondary | as secondary |
| Delete, secondary | gray-50 / gray-dark-100 | red-700 / red-400 | as secondary | as secondary |
| Delete, tertiary | none | red-700 / red-400 | as secondary | as secondary |

### Kept like Base, below our contrast target

All are in dark mode. `packages/tokens/scripts/check-contrast.mjs` lists them.

| State | Contrast | Target | Nearest that passes |
|---|---|---|---|
| Main button, coloured accent, hover | 3.90 to 4.27 | 4.5 | step 700 as a solid fill |
| Main button, coloured accent, pressed | 3.59 to 3.98 | 4.5 | step 700 as a solid fill |
| Delete, pressed | 4.29 | 4.5 | red-700 |
| Delete, secondary, hover and pressed | 4.28, 3.62 | 4.5 | red-300 text |
| Black accent link, pressed, on a card | 4.33 | 4.5 | gray-dark-700 |
| Secondary, pressed | 6.68 | 7 | hover layer (10%) |
| Chosen row, hover (black accent) | 6.39 | 7 | gray-dark-100 as the row colour |

---

Builds on: [0002-use-three-layer-token-architecture.md](0002-use-three-layer-token-architecture.md), [0003-use-css-custom-properties.md](0003-use-css-custom-properties.md), [0010-use-full-word-tshirt-sizing.md](0010-use-full-word-tshirt-sizing.md)
