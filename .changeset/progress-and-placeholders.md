---
"@superuikit/components": minor
"@superuikit/tokens": minor
---

Progress and loading placeholders can do more. Everything is optional.

- `ProgressBar`: `steps` cuts the bar into parts. `min` and `max` set your own start and end. `status` and `errorMessage` show that something failed or is paused, and a failure is announced. `hasBackground` keeps it readable on a photo. `size="large"` and `labels` are new too.
- `ProgressSteps`: a step takes an `icon`, `hasError`, `isOptional`, and `content` such as a form. `marker="dot"` shows small dots. Screen readers hear "Step 2 of 5".
- `Skeleton`: `rows` shows several lines, and `fillSpace` takes all the space around it.
- `SkeletonGroup` is new. It shows a placeholder until the content is there, and says "Loading" once.

Fixed: `ProgressBar` ignored `style`, and the lines of `ProgressSteps` were gone in high contrast mode.
