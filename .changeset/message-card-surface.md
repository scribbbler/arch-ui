---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

**Breaking:** `MessageCard` has a background and a thin border, so it reads as a card on any page. Cards with their own `colors` look the same as before.

- Long text next to a picture no longer gets cut off: the card grows. Without `imagePlacement`, the picture goes on top when the card is narrow.
- The close button has a background on every picture, and there is a little more space above the button.

What to do:

- If you put a `MessageCard` inside something with a border or a background of its own, remove that one.
- To take the new ones away, set `message-card-bg` and `message-card-border` to `transparent`.
- Update your visual tests of `MessageCard`.
