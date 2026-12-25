---
"@superuikit/components": minor
---

**Breaking:** Alert, Badge, Banner, Notification, PageControl, ProgressBar, ProgressSteps, Skeleton, Snackbar, Spinner, SystemBanner, Tag, TagGroup and Toast have the new look.

- Banner, Toast and Snackbar show a filled icon for their status. Pass `icon` to use your own, or `icon={null}` to hide it. The default Toast and Snackbar have no icon.
- The error icon in Alert and Notification is a circle with an exclamation mark, not a cross.
- The default Toast is dark, like Snackbar, and light in dark mode.
- Toasts and snackbars keep the theme, accent and density of the section they come from.
- Spinner turns once in 800ms, and its ring is part of its size, so it looks smaller.
- The current step in ProgressSteps is readable in dark with every accent.
- ProgressBar fills from the right in right-to-left pages, and its endless animation is slower and crosses the whole bar. High contrast mode shows its value.
