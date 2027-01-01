import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Stack, Box } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/Stack',
  component: Stack,
  argTypes: {
    align: { control: 'select', options: ['start', 'center', 'end', 'stretch'] },
    justify: { control: 'select', options: ['start', 'center', 'end', 'space-between'] },
    direction: { control: 'select', options: ['column', 'column-reverse', 'row', 'row-reverse'] },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

const Placeholder = ({ label }: { label: string }) => (
  <Box padding="spacing-component-small" background="color-surface-secondary" border="color-border-default">
    {label}
  </Box>
);

export const Default: Story = {
  args: {
    gap: 'spacing-component-medium',
    children: (
      <>
        <Placeholder label="Item 1" />
        <Placeholder label="Item 2" />
        <Placeholder label="Item 3" />
      </>
    ),
  },
};

export const SmallGap: Story = {
  args: {
    gap: 'spacing-component-xsmall',
    children: (
      <>
        <Placeholder label="Item 1" />
        <Placeholder label="Item 2" />
        <Placeholder label="Item 3" />
      </>
    ),
  },
};

export const LargeGap: Story = {
  args: {
    gap: 'spacing-component-xlarge',
    children: (
      <>
        <Placeholder label="Item 1" />
        <Placeholder label="Item 2" />
        <Placeholder label="Item 3" />
      </>
    ),
  },
};

export const CenterAligned: Story = {
  args: {
    gap: 'spacing-component-medium',
    align: 'center',
    children: (
      <>
        <Box padding="spacing-component-small" background="color-surface-secondary">Short</Box>
        <Box padding="spacing-component-small" background="color-surface-secondary">A longer item</Box>
        <Box padding="spacing-component-small" background="color-surface-secondary">Mid</Box>
      </>
    ),
  },
};

export const SpaceBetween: Story = {
  args: {
    gap: 'spacing-component-medium',
    justify: 'space-between',
    children: (
      <>
        <Placeholder label="Top" />
        <Placeholder label="Bottom" />
      </>
    ),
  },
  decorators: [(Story) => <div style={{ height: 300 }}><Story /></div>],
};

export const RowOnWideScreens: Story = {
  args: {
    direction: { base: 'column', medium: 'row' },
    gap: { base: 'spacing-component-small', medium: 'spacing-layout-content-gap' },
    align: { medium: 'center' },
    children: ['Draft', 'Review', 'Publish'].map((label) => <Placeholder key={label} label={label} />),
  },
};
