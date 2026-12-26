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
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import Anatomy from '@site/src/components/Anatomy';
import { gridParts, GridSizes, GridSpans, GridWidths } from '@site/src/components/Figures/GridFigures';
import PageHeader from '@site/src/components/PageHeader';

export const Demo = ({children}) => (
  <div style={{padding: 'var(--spacing-component-xl)', margin: 'var(--spacing-component-lg) 0', border: 'var(--border-width-default) solid var(--color-border-default)', borderRadius: 'var(--radius-component-lg)'}}>{children}</div>
);

<PageHeader />

<Tabs queryString="tab">
<TabItem value="usage" label="Usage" default>

<Demo><Box isContainer><Grid columns={{base: 4, medium: 12}} gap="spacing-component-sm">{Array.from({length: 12}, (_, i) => <Box key={i} padding="spacing-component-md" background="color-background-muted" radius="radius-component-sm" />)}</Grid></Box></Demo>

Columns help things line up. People find their way faster on a page where edges match.

## Anatomy

<Anatomy title="A page" drawings={gridParts} />

## Recommended grid

<GridSizes />

| Screen | Columns | Gap | Margins |
|--------|---------|-----|---------|
| Phone | 4 | 16px | 16px |
| Tablet, from 600px | 6 | 16px | 24px |
| Laptop, from 1024px | 12 | 24px | 40px |

From 1280px, stop there and keep the content in the middle. Long lines are hard to read.

## Breakpoints

We use the same six sizes everywhere, in design and in code.

| Name | From | Usually |
|------|------|---------|
| **Base** | 0 | A phone |
| **Small** | 480px | A big phone, or a phone on its side |
| **Medium** | 600px | A small tablet |
| **Large** | 768px | A tablet |
| **Extra large** | 1024px | A laptop |
| **Extra extra large** | 1280px | A wide screen |

You don't need all six. Most pages change once or twice.

## Guidelines

### Mobile first

Put everything in one column first, in the order people need it. Then see what can go side by side.

### Spans

Content can take one column or several. Leave some empty to keep a text short, or to let one thing stand out.

<GridSpans />

### Fluid and fixed

A fluid page fills the screen. It suits tables, maps and tools. A fixed page stops at 1280px and sits in the middle. It suits reading.

<GridWidths />

### Container width

A panel on a wide screen is as narrow as a phone. Things in it should look like on a phone.

## Best practices

- **Let small things keep their size.** Don't stretch a button or a tag to a column.
- **Try every width.** Drag the window from narrow to wide, and see if things still line up.

## Accessibility

- Everything must fit at 320px. That is also what people see who zoom in to 400%.
- Keep the same order on every screen. Screen readers follow the order in the code.

</TabItem>
<TabItem value="code" label="Code">

## Quick start

```tsx
import '@superuikit/tokens/css';
import { Grid, GridItem, Layout, LayoutContent } from '@superuikit/components';

export function ProductPage() {
  return (
    <Layout margins="fixed">
      <LayoutContent>
        <Grid columns={{ base: 4, medium: 6, xlarge: 12 }} gap={{ base: 'spacing-component-lg', xlarge: 'spacing-layout-content-gap' }}>
          <GridItem span={{ base: 'full', xlarge: 8 }}>About this product</GridItem>
          <GridItem span={{ base: 'full', xlarge: 4 }}>Price</GridItem>
        </Grid>
      </LayoutContent>
    </Layout>
  );
}
```

## Rules

- Use the names of the sizes in props: `base`, `small`, `medium`, `large`, `xlarge` and `xxlarge`. Never measure the window with a script.
- In your own CSS, write the number: `@media (width >= 600px)`. CSS can't read a token there.
- Inside a panel or a dialog, put a `Box` with `isContainer` around the grid.

## Components

| You want | Use |
|----------|-----|
| Margins | [Layout](/components/layout) |
| Columns | [Grid](/components/grid) |
| The same space between things | [Stack](/components/stack) |
| A place with its own width | [Box](/components/box) with `isContainer` |

## Tokens

| Token | Value |
|-------|-------|
| `breakpoint-small` | 480px |
| `breakpoint-medium` | 600px |
| `breakpoint-large` | 768px |
| `breakpoint-xlarge` | 1024px |
| `breakpoint-xxlarge` | 1280px |
| `spacing-layout-page-gutter` | 16px |
| `spacing-layout-content-gap` | 24px |
| `spacing-layout-edge` | 40px |
| `spacing-layout-section-gap` | 48px |
| `size-container-page` | 1280px |

</TabItem>
</Tabs>
