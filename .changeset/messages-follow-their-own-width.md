---
"@superuikit/components": minor
---

**Breaking:** The actions of an `Alert`, a `Banner` and a `SystemBanner` go under the text as soon as the text beside them would get too narrow, whatever the width of the window. In a `SystemBanner` a single action does too. Styles of your own that expect the actions and the text side by side in the root need a look: a new element holds both.
