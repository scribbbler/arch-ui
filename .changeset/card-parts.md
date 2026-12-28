---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

**Breaking:** `Card` can hold much more, from the same four parts.

- `CardHeader` has layers in a fixed order: `eyebrow`, `logo`, `heading`, `amount`, `paragraph`, and an `illustration` at the end. `onClose` adds a close button.
- A small line is cut after one line and a heading after four. `maxLines` changes that. An amount is never cut, unless you give it a limit.
- `CardMedia` goes anywhere in the card. It takes your own content, such as a video, a map or a `Carousel`, and has `size`, `isInset`, `onPlay` and `action`.
- `CardFooter` has `align`. `CardBody` has `hasPadding` for lists and tables, and scrolls sideways with the keyboard too.
- `Card` has `isSelected` and `isLoading`.
- `CardFeed` is new: cards under each other without boxes, and a grid when there is room. A card with `colors` or a `backgroundImage` keeps its background.
- In a card with `colors`, what lies directly in a part of the card takes your text color: texts, links, lists, lines, a `ProgressBar` and quiet buttons. A primary `Button` there takes your two colors the other way around. Everything deeper keeps the colors of the theme, as before.
- A card with `clickable` can have buttons of its own now. The heading holds the link or the button, and people can press anywhere on the card.

What to change:

- With a `backgroundImage`, `colors` do nothing. Your background no longer shows behind a picture that is see-through, or while the picture loads. Leave `colors` out, or leave the picture out.
- In a card with `colors`, a heading, a text, a link, a list or a button that lies directly in a part had the colors of the theme. Remove styles you added to correct that.
- With `clickable`, the card is a `div` with the link or the button inside. A `ref` and a `className` go to that `div`. Look for the link itself with its role in your tests.
- Give a card with `clickable` a `CardHeader` with `heading`. Without one, screen readers hear its words twice.
- `CardMedia` is a box around the picture. Its `className` goes to the box, and its `ref` still goes to the picture.
- The text of a card with `clickable` can't be selected.
- With `clickable`, an empty `href=""` is a link now, and it was a button. Leave `href` out for a button.
- `Locale` has a new part, `card`, with `close` and `play`. A full `Locale` of your own needs it. The words you give to `AppProvider` don't.
- These classes are gone: `superui-card__header-image`, `superui-card__thumbnail`, `superui-card__contents`, `superui-card__title` and `superui-card__actions`. Use the props of `CardHeader`, `CardMedia` and `CardFooter`.
