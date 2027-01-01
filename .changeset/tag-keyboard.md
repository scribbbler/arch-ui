---
"@superuikit/components": minor
---

**Breaking:** a `clickable` `Tag` is now a button for screen readers, not an option. It works with the keyboard: Enter and Space call `onClick`, once, like a click does.

What to change:

- If your tags sit in an element with `role="listbox"`, add `role="option"` to each tag.
- If your code or tests look for `role="option"` or `aria-selected`, look for a button with `aria-pressed` instead. `isChecked` sets it.
- If you added your own key handler to press the tag, remove it, or it will press twice.
- If your styles or tests use the parts of a tag that is both `clickable` and removable, check them. Its label is now a button of its own, `superui-tag__action`, next to the close button.
- If you relied on `onClick` when someone closes such a tag, use `onRemove`. Closing no longer calls `onClick` too.

New: a `disabled` prop, for pressing and removing.
