---
"@superuikit/components": patch
---

Some components looked different from app to app, because the last stylesheet on the page won. Now they look the same in every app:

- The close button of `Alert`, `Banner`, `Modal`, `Notification`, `SystemBanner` and `Toast` is always 24px, and never 36px. The remove button of `Tag` is always 20px. The area you can press stays the same.
- The add button of `TagGroup` always has its dashed edge.
- An accent `FloatingButton` always has the full accent color.
- `Stepper`, `MessageCard`, `Tour`, `PhoneInput`, `RangeSlider`, `Select` and the filter button of `Table` always keep their own size, space and colors.
