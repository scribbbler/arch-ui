---
"@superuikit/components": minor
---

**Breaking:** `Link` with `external` says "(opens in new tab)" to screen readers only when it has `target="_blank"`. Before, it promised a new tab that never opened. If your tests look for those words, add `target="_blank"` or remove them.

- New: `labels={{ opensInNewTab: '…' }}` changes the words, for example in another language.
- Fixed: `animateUnderline` shows its line. It grows in under the mouse, is always there on touch screens, and doesn't move with reduced motion.
- Fixed: a visited link changes color under the mouse, like any other link.
