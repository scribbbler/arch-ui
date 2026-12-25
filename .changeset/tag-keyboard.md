---
"@superuikit/components": minor
---

A `clickable` `Tag` works with the keyboard: Enter and Space call `onClick`, once, like a click does.

- It is a button for screen readers, and `isChecked` sets `aria-pressed`. Before, it was an option without a list. If your tags sit in an element with `role="listbox"`, add `role="option"` to each tag.
- If you added your own key handler to press the tag, remove it, or it will press twice.
- A tag that is both `clickable` and removable no longer has a button inside a button. Its label is now a button of its own, `superui-tag__action`, next to the close button. Closing the tag no longer calls `onClick` too.
- New `disabled` prop, for pressing and removing.
