---
"@superuikit/tokens": minor
"@superuikit/components": minor
---

**Breaking:** a new look, set from the tokens. All 413 earlier tokens still exist, some with a longer name for their size, but some values change: black text, a black main action, stronger borders, and a darker dark mode.

- A third layer of tokens sets one component at a time, such as `button-radius`.
- `data-accent` picks one of six accents: black, blue, purple, magenta, teal or green.
- `data-density="compact"` makes controls and gaps smaller.
- `data-theme`, `data-accent` and `data-density` work on the page or on any section, and can be nested.
- `ThemeProvider` takes `accent` and `density`. It now always writes `data-theme`, and sets the font of its section.
- `createTheme`: `primaryColor` sets the whole accent, in light and dark: main buttons, checked controls, links, outlines, focus rings and progress. Your exact color is the fill, and the label is white or black, whichever can be read. It keeps the color in nested sections.
  - Use a solid hex, `rgb()`, `hsl()` or `oklch()` color. With a color name, `var()`, `color-mix()` or a see-through color, also set `primaryColorText`: the label can't be worked out, and hover and pressed get no steps of their own.
  - A very dark or very light color is kept exactly too, so checked boxes and buttons can be hard to see on a page of the same tone. Check both light and dark.
- `createTheme` sets the font through the new tokens. It no longer sets `typography-family-sans`, `typography-family-mono` or `color-background-primary`. In your own styles use `typography-family-body` and `typography-family-code`.
- Dialogs, menus and other content in a `Portal` keep the theme, accent and density of the section they came from.
- `components` now depends on `@superuikit/tokens`. The same code makes an accent from one color outside React: `@superuikit/tokens/accent`.
- `brand-template.css` only lists names that change a component, with their values for light, dark and compact.
- Links someone has visited are lighter in dark mode, so they can be read.
- `color-action-primary-hover` and `-active` are visible steps in dark mode too, for buttons you style yourself.

If you override earlier names, most still change the components, such as `radius-medium`, `spacing-16`, `shadow-medium` and `typography-family-sans`. In a section with its own theme or accent, sizes that density changes only follow if the section also sets `data-density`. These names still have a value, but no longer change a component:

| Earlier name | Use instead |
|---|---|
| `color-action-primary-hover`, `color-action-primary-active` | `color-accent-light-layer-hover`, `color-accent-light-layer-active`, and the same with `dark` |
| `color-action-secondary-hover`, `color-action-secondary-active`, `color-action-destructive-active` | `color-background-hover`, `color-background-active` |
| `radius-none`, `radius-xsmall`, `radius-xlarge` | `radius-component-small`, `-medium` or `-large` |
| `shadow-xsmall`, `shadow-shallow-above`, `shadow-shallow-below` | `shadow-component-small`, `-medium` or `-large` |
| `spacing-0`, `-1`, `-14`, `-18`, `-28`, `-36`, `-48`, `-56`, `-64`, `-80`, `-96`, `-112`, `-128` | The `spacing-*` and `size-*` names in `brand-template.css` |
