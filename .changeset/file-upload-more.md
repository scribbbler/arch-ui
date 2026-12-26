---
"@superuikit/components": minor
---

`FileUpload` can list files with their progress, a picture, and buttons to remove one or try again (`items`, `onRemove`, `onRetry`). The new `useFileUploads` keeps that list and calls your function to send each file.

- New: `minSize`, `maxFiles`, `validate`, `onReject`, `showPreviews` and `readOnly`. It reads `FormControl`.
- Files are now checked against `accept` when people drop them, and only one is taken without `multiple`. Folders are refused.
- Sizes in messages are right, such as "1.5 MB" instead of "2 MB". The label `size` writes them in your language.
