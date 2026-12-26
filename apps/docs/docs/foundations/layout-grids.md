---
sidebar_label: Layout grids
title: Layout grids
description: "How things line up on a page, from a phone to a wide screen."
keywords: [breakpoints, columns, responsive, margins]
eyebrow: Look
status: Draft
hide_title: true
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import PageHeader from '@site/src/components/PageHeader';

export const Demo = ({children}) => (
  <div style={{padding: 'var(--spacing-component-xl)', margin: 'var(--spacing-component-lg) 0', border: 'var(--border-width-default) solid var(--color-border-default)', borderRadius: 'var(--radius-component-lg)'}}>{children}</div>
);

<PageHeader />

<Tabs queryString="tab">
<TabItem value="use" label="Use it" default>

<Demo><Box isContainer><Grid columns={{base: 4, medium: 12}} gap="spacing-component-sm">{Array.from({length: 12}, (_, i) => <Box key={i} padding="spacing-component-md" background="color-background-muted" radius="radius-component-sm" />)}</Grid></Box></Demo>

Columns help things line up. People find their way faster on a page where edges match.

## The parts

- **Columns** hold the content. They get wider with the screen.
- **Gaps** are the space between columns. They stay the same.
- **Margins** are the space on both sides of the page.

## A good start

| Screen | Columns | Gap | Margins |
|--------|---------|-----|---------|
| Phone | 4 | 16px | 16px |
| Tablet, from 600px | 6 | 16px | 24px |
| Laptop, from 1024px | 12 | 24px | 40px |

From 1280px, stop there and keep the content in the middle. Long lines are hard to read.

## Screen sizes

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

## Make it helpful

### Start with the phone

Put everything in one column first, in the order people need it. Then see what can go side by side.

### Think of the space, not the device

A panel on a wide screen is as narrow as a phone. Things in it should look like on a phone.

## Watch out for

- **Small things stretched to a column.** A button or a tag keeps its own size.
- **Things that only line up on your screen.** Drag the window from narrow to wide and look.

## Make it work for everyone

- Everything must fit at 320px. That is also what people see who zoom in to 400%.
- Keep the same order on every screen. Screen readers follow the order in the code.

</TabItem>
<TabItem value="build" label="Build it">

<h2 id="copy-this">Copy this</h2>

```tsx
import '@superuikit/tokens/css';
import { Grid, GridItem, Layout, LayoutContent } from '@superuikit/components';

export function ClassPage() {
  return (
    <Layout margins="fixed">
      <LayoutContent>
        <Grid columns={{ base: 4, medium: 6, xlarge: 12 }} gap={{ base: 'spacing-component-lg', xlarge: 'spacing-layout-content-gap' }}>
          <GridItem span={{ base: 'full', xlarge: 8 }}>About this class</GridItem>
          <GridItem span={{ base: 'full', xlarge: 4 }}>Price</GridItem>
        </Grid>
      </LayoutContent>
    </Layout>
  );
}
```

<h2 id="rules">Rules</h2>

- Use the names of the sizes in props. Never measure the window with a script.
- In your own CSS, write the number: `@media (width >= 600px)`. CSS can't read a token there.
- Inside a panel or a dialog, put a `Box` with `isContainer` around the grid.

<h2 id="names">Names in code</h2>

| Name | Code |
|------|------|
| Base | `base` |
| Small | `small` |
| Medium | `medium` |
| Large | `large` |
| Extra large | `xlarge` |
| Extra extra large | `xxlarge` |

<h2 id="the-parts-in-code">The parts in code</h2>

| You want | Use |
|----------|-----|
| Margins | [Layout](/components/layout) |
| Columns | [Grid](/components/grid) |
| The same space between things | [Stack](/components/stack) |
| A place with its own width | [Box](/components/box) with `isContainer` |

<h2 id="tokens">Tokens</h2>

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
