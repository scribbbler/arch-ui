---
"@superuikit/components": minor
---

**Breaking:** `CardType` has six more names: `diners`, `jcb`, `unionpay`, `maestro`, `elo` and `uatp`. If your code has something for every type, such as `Record<CardType, string>`, add them.

`PaymentCard` and `getCardType` know Diners Club, JCB, UnionPay, Maestro, Elo and UATP, with their digit groups and lengths.
