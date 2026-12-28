---
"@superuikit/components": minor
---

**Breaking:** the space at the sides of `HeaderNavigation` comes from the token `header-navigation-padding-x`, which did nothing before. It is 24px now and was 16px. To keep 16px, set `--header-navigation-padding-x: var(--spacing-component-large)` on the header with your own class.

The styles for `superui-header-navigation__list`, its `--left`, `--center` and `--right`, and `superui-header-navigation__item` are gone. No component used them. If your code has these class names, use `HeaderNavigationLeft` and `HeaderNavigationRight`.
