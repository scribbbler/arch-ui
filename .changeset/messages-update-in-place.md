---
"@superuikit/components": minor
---

`toast()` and `snackbar()` give back `{ update, close }`, so "Saving" can turn into "Saved" in the same place. New are `isLoading` and `progress`, which show a ring at the start.

`SnackbarProvider` has a `position`. The time of a `Snackbar` now stops under the mouse, and the time of both also stops while the keyboard is inside.

If you call `toast()` or `snackbar()` as the short body of an effect, add braces: `useEffect(() => { toast(…); })`.
