---
sidebar_label: Layout grids
title: Layout grids
description: "How things line up on a page, from a phone to a wide screen."
keywords: [breakpoints, columns, responsive, margins]
eyebrow: Styles
status: Draft
hide_title: true
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Anatomy from '@site/src/components/Anatomy';
import { gridParts, GridSizes, GridSpans, GridWidths } from '@site/src/components/Figures/GridFigures';
import PageHeader from '@site/src/components/PageHeader';
import { Sample } from '@site/src/components/Samples';
import { ProjectPage } from '@site/src/samples/layout-grids';

<PageHeader />

<Tabs queryString="tab">
<TabItem value="usage" label="Usage" default>

<Sample><ProjectPage /></Sample>

**Common alternative names**

Column grid, grid system, responsive grid

## Anatomy

<Anatomy title="A page" drawings={gridParts} />

## Usage

Columns help things line up. People find their way faster on a page where edges match.

### Mobile first

Put everything in one column first, in the order people need it. Then see what can go side by side.

### Spans

Content can take one column or several. Leave some empty to keep a text short, or to let one thing stand out.

<GridSpans />

### Fluid and fixed

A fluid page fills the screen. It suits tables, maps and tools. A fixed page stops at one width and sits in the middle. It suits reading.

<GridWidths />

### Container width

A panel on a wide screen is as narrow as a phone. Things in it should look like on a phone.

## Scale

### Recommended grid

<GridSizes />

| Screen | Columns | Gaps and margins |
|--------|---------|------------------|
| **Phone** | 4 | Both are small |
| **Tablet** | 6 | The margins grow |
| **Laptop** | 12 | Both grow |

On a wide screen, stop growing and keep the content in the middle. Long lines are hard to read.

### Breakpoints

We use the same six sizes everywhere, in design and in code.

| Name | Usually |
|------|---------|
| **Base** | A phone |
| **Small** | A big phone, or a phone on its side |
| **Medium** | A small tablet |
| **Large** | A tablet |
| **XLarge** | A laptop |
| **XXLarge** | A wide screen |

You don't need all six. Most pages change once or twice.

## Best practices

- **Try every width.** Drag the window from narrow to wide, and see if things still line up.

### Alignment

### Width

### Small screens

## Accessibility

- Everything must fit on the narrowest phone. That is also what people see who zoom in to 400%.
- Keep the same order on every screen. Screen readers follow the order in the code.

</TabItem>
<TabItem value="tokens" label="Tokens">

## Semantic tokens

### Screen sizes

Each size starts here and goes on to the next one. Base starts at 0.

<TokenTable
  tokens={{
    'breakpoint-small': 'A big phone, or a phone on its side',
    'breakpoint-medium': 'A small tablet. The grid gets 6 columns.',
    'breakpoint-large': 'A tablet',
    'breakpoint-xlarge': 'A laptop. The grid gets 12 columns.',
    'breakpoint-xxlarge': 'A wide screen',
  }}
/>

### Gaps and margins

<TokenTable
  tokens={{
    'spacing-layout-page-gutter': 'Margins on a phone. Gaps on a phone and a tablet.',
    'spacing-layout-content-gap': 'Margins on a tablet. Gaps on a laptop.',
    'spacing-layout-edge': 'Margins on a laptop',
    'spacing-layout-section-gap': 'Between two sections of a page',
  }}
/>

### Page width

<TokenTable
  tokens={{
    'size-container-page': 'Where a fixed page stops',
  }}
/>

</TabItem>
<TabItem value="code" label="Code">

## Basic usage

```tsx
import '@superuikit/tokens/css';
import { Grid, GridItem, Layout, LayoutContent } from '@superuikit/components';

export function ProductPage() {
  return (
    <Layout margins="fixed">
      <LayoutContent>
        <Grid columns={{ base: 4, medium: 6, xlarge: 12 }} gap={{ base: 'spacing-component-large', xlarge: 'spacing-layout-content-gap' }}>
          <GridItem span={{ base: 'full', xlarge: 8 }}>About this product</GridItem>
          <GridItem span={{ base: 'full', xlarge: 4 }}>Price</GridItem>
        </Grid>
      </LayoutContent>
    </Layout>
  );
}
```

### Rules

- Use the names of the sizes in props: `base`, `small`, `medium`, `large`, `xlarge` and `xxlarge`. Never measure the window with a script.
- In your own CSS, write the number: `@media (width >= 600px)`. CSS can't read a token there.
- Inside a panel or a dialog, put a `Box` with `isContainer` around the grid.

### Components

| Need | Use |
|------|-----|
| Margins | [Layout](/components/layout) |
| Columns | [Grid](/components/grid) |
| The same space between things | [Stack](/components/stack) |
| A place with its own width | [Box](/components/box) with `isContainer` |

## Accessibility implementation

- Everything has to fit at 320px, without scrolling to the side (WCAG 1.4.10). Only things that need two directions, such as a map or a large table, may scroll.
- Never change the order with CSS. The keyboard and screen readers follow the order in the code.

</TabItem>
<TabItem value="changelog" label="Status & changelog">

## Status

<ComponentStatus />

## Changelog

<ComponentChanges tokens="breakpoint-, spacing-layout-" />

[Changelog](/get-started/whats-new) has the changes to the whole design system.

</TabItem>
</Tabs>
