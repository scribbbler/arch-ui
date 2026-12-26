---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

**Breaking:** on a `Card` with a `backgroundImage`, the text is now pure white instead of light gray, and the main button is white with black words.

What to do:

- Look at your cards with a picture, and update their visual tests. If you made the text or the button brighter yourself, you can remove that.
- If you pasted a brand accent by hand, add two values for light and dark: `color-accent-light-photo-fill`, `color-accent-light-photo-fill-text`, and the same with `dark`. Without them, its main button on a picture is white. `createTheme` and `accentFromColor` make them for you.

New:

- Three see-through surfaces, `color-surface-translucent-thin`, `-medium` and `-thick`, with `size-blur-surface` for the blur. Main text stays readable on them over any picture, also a white or a black one.
- The colors of the card work on your own pictures too: put `data-theme="dark" data-on-photo` around the words, on a dark layer.
