---
'@superuikit/components': patch
---

- **Breaking:** the open lists of `PhoneInput` and `TimezonePicker` have the same edge as every other list: only the shadow in light, and a line in dark.
- `Pagination` with `hasPagePicker` stays on one line. With little room, the buttons to the first and last page go away, then the number of pages, which screen readers still hear. With very little room, only the current page is left between the arrows.
- `AiSourceList` is a landmark only when you give it an `aria-label`. The words above it now name the list, so a conversation with many answers doesn't have many landmarks called "Sources".
