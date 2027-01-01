---
"@superuikit/components": minor
---

**Breaking:** the names of cards on the screen changed, such as "Disc" to "Discover". If your tests or help pages look for the short ones, change them. To keep the short ones, use `labels.brands`.

`PaymentCard` shows Discover, Diners, UnionPay and Maestro in full, with more room before the number. Screen readers say the full name of every card. Translate it with `labels.brandNames`.
