---
"@superuikit/components": minor
---

**Breaking:** in `Breadcrumbs`, an earlier step without an `href` is now plain text. It looked like a link before, but did nothing.

- The first word now sits at the same height as the others.

What to do: give each step that people can open an `href`. If your styles or tests look for a link in a step without one, look for its text instead.
