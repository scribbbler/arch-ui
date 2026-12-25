---
sidebar_label: Icons
title: Icons
description: Super UI uses Google's Material Symbols. Every icon comes outlined and filled.
eyebrow: Expression
status: Draft
hide_title: true
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Guidance from '@site/src/components/Guidance';
import IconSearch from '@site/src/components/IconSearch';
import PageHeader from '@site/src/components/PageHeader';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';

<PageHeader />

<Tabs>
<TabItem value="usage" label="Usage" default>

<IconSearch />

**Common alternative names**

Iconography, glyphs, pictograms, symbols

---

## Outlined and filled

Icons are outlined by default. Add `filled` for the solid version.

<table>
  <thead><tr><th>Icon</th><th>Outlined</th><th>Filled</th></tr></thead>
  <tbody>
    <tr><td><code>HomeIcon</code></td><td><HomeIcon /></td><td><HomeIcon filled /></td></tr>
    <tr><td><code>StarIcon</code></td><td><StarIcon /></td><td><StarIcon filled /></td></tr>
    <tr><td><code>FavoriteIcon</code></td><td><FavoriteIcon /></td><td><FavoriteIcon filled /></td></tr>
  </tbody>
</table>

| Version | Use it for |
|---|---|
| Outlined | Actions, navigation and anything not selected |
| Filled | The selected or active item, and status icons such as success and error |

Never show a state by fill alone. Pair it with text, color and the right ARIA attribute.

About a third of the icons, such as `CloseIcon` and `SearchIcon`, have no enclosed area to fill, so both versions look the same. The search shows those once.

---

## Sizes

| Size | Preview | Use it for |
|---|---|---|
| `size={16}` | <SearchIcon size={16} /> | Small text, compact UI and table cells |
| `size={20}` | <SearchIcon size={20} /> | Buttons and form controls |
| `size={24}` | <SearchIcon /> | Navigation, headers and standalone icons. The default. |

---

## Accessibility

- Next to visible text, an icon is decorative. It is hidden from screen readers by default.
- When the icon is the only content, name the button with `aria-label`.
- When an icon stands alone and carries meaning, pass `aria-label` to the icon itself.
- Give icon-only buttons a comfortable target, ideally 44 by 44 pixels.

---

## Do / Don't

<Guidance.Grid>
  <Guidance.Do description="Put the icon in a button and name the button.">
    <code>{'<button aria-label="Close"><CloseIcon /></button>'}</code>
  </Guidance.Do>
  <Guidance.Dont description="Don't put a click handler on the icon.">
    <code>{'<CloseIcon onClick={close} />'}</code>
  </Guidance.Dont>
</Guidance.Grid>

<Guidance.Grid>
  <Guidance.Do description="Let the icon take the color of its text.">
    <CloseIcon /> <code>currentColor</code>
  </Guidance.Do>
  <Guidance.Dont description="Don't hard-code a color. It won't follow the theme.">
    <code>{'<CloseIcon color="#333" />'}</code>
  </Guidance.Dont>
</Guidance.Grid>

</TabItem>
<TabItem value="code" label="Code">

<h2>Import</h2>

```tsx
import { HomeIcon } from '@superuikit/icons/HomeIcon';

<HomeIcon />
<HomeIcon filled size={20} />
```

`import { HomeIcon } from '@superuikit/icons'` also works, and production builds still include only the icons you use. The direct path keeps development servers fast, because the full index lists every icon.

<h2>Props</h2>

| Prop | Type | Default | Description |
|---|---|---|---|
| `filled` | `boolean` | `false` | Shows the solid version |
| `size` | `16 \| 20 \| 24` | `24` | Width and height in pixels |
| `color` | `string` | `"currentColor"` | Any CSS color. Prefer a token. |
| `aria-label` | `string` | – | Names an icon that stands alone |
| `rtl` | `boolean` | Set per icon | Flips the icon in right-to-left layouts |

Other SVG attributes are passed through.

<h2>Right-to-left</h2>

Icons that point forwards or backwards, such as `ArrowBackIcon`, flip on their own when `dir="rtl"` is set. Pass `rtl={false}` to stop it, or `rtl` to flip another icon.

<h2>Names</h2>

Names follow Google's: `arrow_back` becomes `ArrowBackIcon`. A name that starts with a digit gets an underscore: `360` becomes `_360Icon`.

Earlier Super UI names, such as `PlusIcon`, still work but are deprecated. The search finds icons by either name. Google uses a few of them for other drawings: for a plain arrow, use `ArrowBackIcon` and `ArrowForwardIcon`, not `ArrowLeftIcon` and `ArrowRightIcon`.

<h2>Your own icons</h2>

Components accept any React element as an icon, so you can use your own SVG:

```tsx
<Button startEnhancer={<MyLogo />}>Continue</Button>
```

<h2>Updating the set</h2>

The icons are generated when the repository is installed or built. To take Google's latest, run:

```bash
pnpm --filter @superuikit/icons update-icons
```

<h2>License</h2>

The drawings are [Material Symbols](https://github.com/google/material-design-icons) by Google, under the Apache License 2.0. The license and notice ship with `@superuikit/icons`. Keep them if you copy the drawings elsewhere.

</TabItem>
<TabItem value="changelog" label="Status & changelog">

Status & changelog coming soon.

</TabItem>
</Tabs>
