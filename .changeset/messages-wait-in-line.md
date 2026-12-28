---
"@superuikit/components": minor
---

**Breaking:** One snackbar shows at a time, and three toasts at most. Further messages wait in line, in order, and their time starts when they show, so an action like Undo stays for its full time. An error goes before the others that wait, but never cuts off the one on screen. A message that never closes holds up the ones behind it, except for an error, which shows beside it.
