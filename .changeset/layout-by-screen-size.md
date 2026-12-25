---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

Layout parts can change with the screen size. Everything is optional.

- `Box`, `Stack`, `Inline`, `Grid` and `FlexGrid`: props such as `padding`, `gap`, `align` and `columns` take a value for each screen size, like `{ base: 'spacing-8', medium: 'spacing-24' }`. The sizes are the breakpoint tokens: `small`, `medium`, `large`, `xlarge` and `xxlarge`.
- `Box`: `isContainer` makes things inside follow the width of the box, not of the screen.
- `Stack`: `direction` can be `row`, so things go next to each other when there is room.
- `GridItem` is new: `span`, `skip`, `hide` and `order`.
- `FlexGrid`: `columns`, `gap` and `isLastRowFilled` give even space and a tidy last row.
- `Layout`: `margins` for the sides of the page, and `stackBelow` for a sidebar on a phone.
- All of them pass on HTML attributes, and keep their look when you set `style`.

Fixed: `Grid` with a value for each screen size stayed at the first one, unless a container was around it. It now follows the screen. `Grid` is no longer a container itself, so a `Grid` in a `Grid` follows the screen too. Put a `Box isContainer` around it if it should follow its space.
