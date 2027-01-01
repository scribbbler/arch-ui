---
"@superuikit/components": patch
---

The place for messages of `ToastProvider` and `SnackbarProvider` is a region with a name, so people with a screen reader can go there. It is only a region while a message shows. In a test, look for the role `region`, not `group`.
