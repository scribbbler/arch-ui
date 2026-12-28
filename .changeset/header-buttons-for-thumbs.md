---
'@superuikit/components': minor
---

**Breaking:** Every button in `MobileHeader` is at least 44 by 44px. The back button was 32 by 32px. A small title still starts at the same place, and the arrow is 12px from the edge instead of 4px. The menu button of `AppNavBar` is 44px too, and was 36px.

With `hasPhoneMenu`, `AppNavBar` also moves its items into the menu when they don't fit in the bar. Before, a bar in a narrow part of a wide window cut off the last items.
