---
"@superuikit/components": minor
---

**Breaking:** dropped files are now checked like chosen ones. Files that don't match `accept` are refused, only one is taken without `multiple`, and folders are refused. Before, `onDrop` got them all. If people should drop several files, add `multiple`. If other kinds of files are fine, add them to `accept`. `onReject` tells you what was refused.

`FileUpload` can list files with their progress, a picture, and buttons to remove one or try again (`items`, `onRemove`, `onRetry`). The new `useFileUploads` keeps that list and calls your function to send each file.

- New: `minSize`, `maxFiles`, `validate`, `onReject`, `showPreviews` and `readOnly`. It reads `FormControl`.
- Sizes in messages are right, such as "1.5 MB" instead of "2 MB". The label `size` writes them in your language.
