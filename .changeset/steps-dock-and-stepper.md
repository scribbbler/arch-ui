---
"@superuikit/components": patch
---

`ProgressSteps` no longer breaks short words in a narrow column. Four steps get the smaller text under 480px, as five did, and all do under 280px. In a box that fits its content, it is 320px wide now. The smaller buttons of a wide `ButtonDock` stay in one row with `fullWidth`. A `Stepper` goes to its limit when a step would pass it, instead of doing nothing.
