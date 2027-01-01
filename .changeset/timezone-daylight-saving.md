---
"@superuikit/components": minor
---

`TimezonePicker` shows the right offsets in summer. They include daylight saving, and Caracas is corrected to UTC-04:00. Pass the new `date` prop to get the offsets for another day than today. The list goes from west to east on that day, so the order can change with the season.

Without `date`, a page rendered on the server shows the name first, and the offset once the browser has taken over.
