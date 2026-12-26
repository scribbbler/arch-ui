---
"@superuikit/components": patch
---

Fixes for fields that read a number.

- `DurationPicker` says "Write a number, such as 30" after a text such as "." or "1,2,3". Before, that could empty the whole page. Translate it with `labels.notANumber`.
- `Stepper` ignores a number that is too large for a computer.
- `ButtonTimed` doesn't hang anymore when `initialTime` is `NaN`.
