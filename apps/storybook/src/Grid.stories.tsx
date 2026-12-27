import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Grid, GridItem, Box } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/Grid',
  component: Grid,
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

const Cell = ({ children }: { children: React.ReactNode }) => (
  <Box padding="spacing-component-small" background="color-surface-secondary" border="color-border-default" radius="border-radius-small">
    {children}
  </Box>
);

export const TwoColumns: Story = {
  args: {
    columns: 2,
    gap: 'spacing-component-medium',
    children: (
      <>
        <Cell>1</Cell>
        <Cell>2</Cell>
        <Cell>3</Cell>
        <Cell>4</Cell>
      </>
    ),
  },
};

export const ThreeColumns: Story = {
  args: {
    columns: 3,
    gap: 'spacing-component-medium',
    children: (
      <>
        {Array.from({ length: 6 }, (_, i) => (
          <Cell key={i}>Cell {i + 1}</Cell>
        ))}
      </>
    ),
  },
};

export const FourColumns: Story = {
  args: {
    columns: 4,
    gap: 'spacing-component-small',
    children: (
      <>
        {Array.from({ length: 8 }, (_, i) => (
          <Cell key={i}>{i + 1}</Cell>
        ))}
      </>
    ),
  },
};

export const AutoFill: Story = {
  args: {
    columns: 'auto',
    gap: 'spacing-component-medium',
    children: (
      <>
        {Array.from({ length: 6 }, (_, i) => (
          <Cell key={i}>Auto {i + 1}</Cell>
        ))}
      </>
    ),
  },
};

export const Responsive: Story = {
  args: {
    columns: { base: 1, small: 2, large: 3, xlarge: 4 },
    gap: 'spacing-component-medium',
    children: (
      <>
        {Array.from({ length: 8 }, (_, i) => (
          <Cell key={i}>Item {i + 1}</Cell>
        ))}
      </>
    ),
  },
};

export const DifferentRowAndColGap: Story = {
  args: {
    columns: 3,
    rowGap: 'spacing-component-medium',
    colGap: 'spacing-component-small',
    children: (
      <>
        {Array.from({ length: 6 }, (_, i) => (
          <Cell key={i}>Cell {i + 1}</Cell>
        ))}
      </>
    ),
  },
};

/* ─── Screen sizes and items ─────────────────────────────────────────────────── */

export const ByScreenSize: Story = {
  args: {
    columns: { base: 1, small: 2, large: 3, xlarge: 4 },
    gap: { base: 'spacing-component-small', large: 'spacing-layout-content-gap' },
    children: Array.from({ length: 8 }, (_, i) => <Cell key={i}>{i + 1}</Cell>),
  },
};

export const Items: Story = {
  render: () => (
    <Grid columns={{ base: 1, medium: 6, xlarge: 12 }} gap="spacing-component-medium">
      <GridItem span={{ medium: 4, xlarge: 8 }}><Cell>Product</Cell></GridItem>
      <GridItem span={{ medium: 2, xlarge: 3 }} skip={{ xlarge: 1 }}><Cell>Price</Cell></GridItem>
      <GridItem span={3} skip={{ medium: 3 }}><Cell>Skips 3</Cell></GridItem>
      <GridItem span="full"><Cell>The whole row</Cell></GridItem>
      <GridItem span={3} hide={{ base: true, medium: false }}><Cell>Not on a phone</Cell></GridItem>
      <GridItem span={3} order={{ medium: -1 }}><Cell>First from 600px</Cell></GridItem>
    </Grid>
  ),
};

export const InAContainer: Story = {
  render: () => (
    <div style={{ inlineSize: '520px', maxInlineSize: '100%' }}>
      <Box isContainer>
        <Grid columns={{ base: 1, small: 2, large: 4 }} gap="spacing-component-medium">
          {Array.from({ length: 4 }, (_, i) => <Cell key={i}>{i + 1}</Cell>)}
        </Grid>
      </Box>
    </div>
  ),
};

export const LinedUp: Story = {
  render: () => (
    <Grid columns={4} gap="spacing-component-medium" align="center">
      <Cell>High<br />thing<br />here</Cell>
      <Cell>Middle</Cell>
      <GridItem align="start"><Cell>Top</Cell></GridItem>
      <GridItem align="end"><Cell>Bottom</Cell></GridItem>
    </Grid>
  ),
};
