# Token Naming Conventions

This document is the authoritative reference for naming tokens. Claude Code must read this before creating any token. Deviation is not permitted — consistency is what makes the system usable by agents and humans alike.

---

## The Three Layers

Every token belongs to exactly one layer. Never skip a layer.

```
Primitive  →  Semantic  →  Component
```

| Layer | File location | Named by | Used by |
|---|---|---|---|
| Primitive | `tokens/src/primitive/` | Literal value | Semantic tokens only |
| Semantic | `tokens/src/semantic/` | Meaning / intent | Component tokens and directly in components |
| Component | `tokens/src/component/` | Component + property | That component's CSS only |

---

## Naming Pattern

All tokens follow this pattern:

```
[category]-[concept]-[variant?]-[state?]
```

In CSS output, tokens are prefixed with `--` and segments are separated by `-`:

```css
--color-action-primary
--color-action-primary-hover
--spacing-component-medium
--button-radius
```

---

## Category Reference

Always start with one of these categories. Do not invent new categories.

| Category | Used for |
|---|---|
| `color` | All colour values |
| `spacing` | Margin, padding, gap values |
| `radius` | Border radius |
| `typography` | Font family, size, weight, line height |
| `shadow` | Box shadows |
| `motion` | Duration, easing, delay |
| `size` | Fixed widths, heights, icon sizes, and how much something grows (`size-scale-*`, no unit) |
| `opacity` | How see-through a whole element is, from 0 to 1. For a see-through colour, use a `color` token |
| `z` | Z-index values |
| `breakpoint` | Screen and container sizes where the layout changes. Primitive only |
| `border` | Border width (not colour — that is `color-border-*`) |

---

## Primitive Token Names

Format: `[category]-[scale-name]-[step]`

```
color-gray-50
color-gray-100
color-blue-500
spacing-4
spacing-16
radius-small
radius-large
typography-size-14
typography-weight-semibold
shadow-small
motion-duration-fast
opacity-25
size-scale-135
breakpoint-medium
```

Rules:
- Colour steps are numeric: 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950
- Spacing steps are the pixel value as a number: `spacing-4` = 4px
- Opacity steps are the percentage: `opacity-25` = 0.25. Scale steps are the percentage too: `size-scale-135` = 1.35
- Named scales only for radius and shadow (`small`, `medium`, `large`), and for motion (`fast`, `slow`) — not colour or spacing
- CSS can't read a breakpoint token inside `@media` or `@container`. Write its number there, as `(width < 600px)` or `(width >= 600px)`. The token check fails a number that is not in `primitive/breakpoint.json`
- Props that change with the screen size use the same names, and `base` for everything below: `{ base: 1, medium: 2 }` (ADR 0043)

---

## Semantic Token Names

Format: `[category]-[concept]-[variant?]-[state?]`

Concept describes intent, not appearance. `color-action-primary` not `color-blue`.

```
color-background-default
color-background-subtle
color-background-inverse
color-text-default
color-text-subtle
color-text-disabled
color-text-danger
color-action-primary
color-action-primary-hover
color-action-secondary
color-action-destructive
color-border-default
color-border-focus
color-border-danger
color-feedback-danger-bg
color-feedback-success-bg
spacing-layout-section-gap
spacing-layout-page-gutter
spacing-component-small
spacing-component-medium
spacing-control-gap
spacing-container-padding-medium
radius-component-small
radius-component-medium
radius-component-full
shadow-component-small
shadow-component-medium
shadow-overlay
opacity-faint
motion-semantic-delay-short
size-scale-selected
```

Rules:
- Never name a semantic token after its primitive value (`color-blue` is wrong, `color-action-primary` is right)
- States go at the end: `hover`, `focus`, `active`, `disabled`, `error`, `selected`
- Waits before something opens on hover are `delay`, not `duration`. Reduced motion sets durations to 0 and leaves delays alone
- Variants go before states: `color-action-primary-hover` not `color-hover-action-primary`

---

## Component Token Names

Format: `[component]-[property]-[variant?]-[state?]`

Component is lowercase, no spaces. Property describes the CSS property it controls.

```
button-bg-default
button-bg-hover
button-bg-disabled
button-text-default
button-text-disabled
button-border-default
button-border-focus
button-radius
button-padding-x-small
button-padding-x-medium
button-padding-x-large
button-padding-y-small
button-padding-y-medium
input-bg-default
input-bg-error
input-border-default
input-border-focus
input-border-error
input-text-default
input-text-placeholder
input-text-disabled
badge-bg-success
badge-bg-danger
badge-text-success
```

Rules:
- Component tokens reference semantic tokens, never primitives
- If a component token would just alias a semantic token with no customisation benefit, skip it and use the semantic token directly
- `x` and `y` for directional padding/margin: `padding-x` = horizontal, `padding-y` = vertical

---

## What Never to Do

- Do not name a token after a colour: `color-blue`, `color-red-light` — wrong
- Do not use camelCase: `colorActionPrimary` — wrong
- Do not use underscores: `color_action_primary` — wrong
- Do not abbreviate inconsistently: `bg` is acceptable for background, `txt` is not acceptable for text — use `text`
- Do not create a semantic token that is only used once in one component — use a component token instead
- Do not create a primitive token with a semantic name: `color-primary` as a primitive — wrong, that belongs in semantic layer
- Do not skip the semantic layer: component token referencing a primitive directly — wrong

---

## Size Names

A size has one of seven names, everywhere: in tokens, props, class names, docs and Storybook ([decision 0064](../decisions/0064-use-one-set-of-size-names.md)).

| In code and tokens | For people |
|---|---|
| `xxsmall` | XXSmall |
| `xsmall` | XSmall |
| `small` | Small |
| `medium` | Medium |
| `large` | Large |
| `xlarge` | XLarge |
| `xxlarge` | XXLarge |

- Use only the sizes that a component has. The usual one is `medium`, and larger and smaller ones go from there.
- Never write xs, sm, md, lg, xl, 2xl, micro or mini. Never call a size `default`, `compact` or `spacious`.
- `compact` is a density: how much room the same thing takes. Menu, MenuButton and Accordion have it as `density`.
- `node scripts/check-size-names.mjs` finds the old names.

---

## Accepted Abbreviations

These are the only abbreviations permitted. Use the full word for everything else.

| Abbreviation | Full word |
|---|---|
| `bg` | background |
| `x` | horizontal (in padding/margin context) |
| `y` | vertical (in padding/margin context) |
| `z` | z-index |

---

## Adding a New Token — Checklist

Before creating a new token, answer these questions:

1. Does a token with this meaning already exist? Check `tokens/build/json/tokens.json` first.
2. Is this a primitive, semantic, or component concern?
3. Does the name follow the pattern for its layer?
4. If semantic: does it reference a primitive, not a hardcoded value?
5. If component: does it reference a semantic token, not a primitive?
6. Is the name describing intent, not appearance?
7. Would another component ever reuse this token? If yes, it should be semantic, not component.

If all seven pass — add the token, rebuild, then use it.
