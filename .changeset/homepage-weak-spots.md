---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

**Breaking:** Small fixes of space, found while the homepage was made.

- Tag has no space around it any more, so it lines up with the text above and below. In a row of tags, make the space with TagGroup, or with the `gap` of Inline or Stack.
- FormControl has 16px below it instead of 24px. Between two fields it is still 24px. A form that makes its own space can set `--form-control-gap` to 0.
- SegmentedControl: in dark mode, the chosen segment has a clear edge. In a narrow place, the space beside the words gets smaller before the control scrolls.
- List: something short at the end, such as a price, stays beside the text in a narrow row.
- Charts: `hideTableButton` hides "Show as table". Screen readers still get the table. The button starts at the edge when it has no room beside the title.
- Modal: the focus ring of a full screen is inside the edge of the window, where people can see it.
- Breadcrumbs and Pagination take an `aria-label`, for a page with more than one.
- Calendar: the month and the year fit beside each other on a phone.
