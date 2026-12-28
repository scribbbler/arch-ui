---
'@superuikit/tokens': minor
'@superuikit/components': minor
---

**Breaking:** Fields, choices, cards, dialogs, tabs, tags and badges have clearer spacing and type.

- Button: small and square buttons have corners of 8px, like the others. `xsmall` and `xxsmall` keep 4px.
- Fields: 16px at the sides at every size, 12px between icon and text, and a cross of 20px. In the compact density, 12px and 8px. `FormLabel` has the size of the text in the field, `FormCaption` has the size of the other messages, and fields are 24px apart.
- Checkbox, Radio and Toggle: labels are medium. Options in a group are 12px apart, and `RadioV2` and `CheckboxV2` are as tall as their text. Only what you see can be pressed, at least 24px tall. In a group, the space between the options belongs to them. `Radio` has no margins of its own any more, so put it in a `RadioGroup` or give it space yourself.
- Card: the text sits close under its title and the buttons under the text, without a line above them. Two buttons in a footer have space between them.
- Dialog and Modal: the title is closer to its text. An icon in a Dialog has a round surface. The close button of a Modal is 36px, and its text is black.
- Tabs and TabsMotion: 16px at the sides of each tab with no gap between tabs, and an active line of 4px. New `activeArtwork` shows another icon while a tab is open, such as the filled one. `TabsMotion` also has `artwork`, and a gray line under the row.
- Tabs: two Tabs with the same values on one page no longer share ids. The ids are made up by each Tabs, so if you linked to `superui-tab-…` or `superui-tabpanel-…`, set the new `id` and link to `id-tab-value` or `id-panel-value`.
- Tag: corners of 4px (`xsmall`, `small`) and 8px (`medium`, `large`), text of 14px in `small`, and icons that fit the size. In a `TagGroup`, tags are 8px apart.
- Badge: one figure is a circle, and `small` is 16px tall.
- The token `tabs.gap` is gone. New tokens: `spacing.field.icon-gap`, `size.tag.xxsmall`, `tag.gap-large`, `badge.height-small`, `badge.radius-rectangle` and `dialog.icon-surface-size`.
