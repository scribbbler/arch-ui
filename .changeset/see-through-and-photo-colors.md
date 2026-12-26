---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

New: three see-through surfaces, `color-surface-translucent-thin`, `-medium` and `-thick`, with `size-blur-surface` for the blur. Main text stays readable on them over any picture, also a white or a black one.

Text on a `Card` with a `backgroundImage` is now pure white instead of light gray, and its main button is white with black words. The same colors work on your own pictures: put `data-theme="dark" data-on-photo` around the words, on a dark layer.

An accent has two more values, `photo-fill` and `photo-fill-text`. `createTheme` and `accentFromColor` make them for you. If you pasted a brand accent by hand, add them, or its main button on a picture is white.
