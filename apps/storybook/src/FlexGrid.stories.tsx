import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FlexGrid, FlexGridItem } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/FlexGrid',
  component: FlexGrid,
} satisfies Meta<typeof FlexGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

const Cell = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      padding: '16px',
      backgroundColor: 'var(--color-background-subtle)',
      color: 'var(--color-text-default)',
      textAlign: 'center',
    }}
  >
    {children}
  </div>
);

export const TwoColumns: Story = {
  render: () => (
    <FlexGrid>
      <FlexGridItem span={6}>
        <Cell>Column 1</Cell>
      </FlexGridItem>
      <FlexGridItem span={6}>
        <Cell>Column 2</Cell>
      </FlexGridItem>
    </FlexGrid>
  ),
};

export const ThreeColumns: Story = {
  render: () => (
    <FlexGrid>
      <FlexGridItem span={4}>
        <Cell>Column 1</Cell>
      </FlexGridItem>
      <FlexGridItem span={4}>
        <Cell>Column 2</Cell>
      </FlexGridItem>
      <FlexGridItem span={4}>
        <Cell>Column 3</Cell>
      </FlexGridItem>
    </FlexGrid>
  ),
};

export const MixedSpans: Story = {
  render: () => (
    <FlexGrid>
      <FlexGridItem span={8}>
        <Cell>Span 8</Cell>
      </FlexGridItem>
      <FlexGridItem span={4}>
        <Cell>Span 4</Cell>
      </FlexGridItem>
      <FlexGridItem span={3}>
        <Cell>Span 3</Cell>
      </FlexGridItem>
      <FlexGridItem span={6}>
        <Cell>Span 6</Cell>
      </FlexGridItem>
      <FlexGridItem span={3}>
        <Cell>Span 3</Cell>
      </FlexGridItem>
    </FlexGrid>
  ),
};

const seven = Array.from({ length: 7 }, (_, index) => <Cell key={index}>{index + 1}</Cell>);

export const Columns: Story = {
  render: () => <FlexGrid columns={{ base: 1, small: 2, large: 4 }}>{seven}</FlexGrid>,
};

export const FilledLastRow: Story = {
  render: () => <FlexGrid columns={{ base: 1, small: 2, large: 4 }} isLastRowFilled>{seven}</FlexGrid>,
};

export const OwnGap: Story = {
  render: () => (
    <FlexGrid gap={{ base: 'spacing-component-small', large: 'spacing-layout-content-gap' }}>
      <FlexGridItem span={{ base: 12, medium: 8 }}><Cell>8</Cell></FlexGridItem>
      <FlexGridItem span={{ base: 12, medium: 4 }}><Cell>4</Cell></FlexGridItem>
      <FlexGridItem span={6}><Cell>6</Cell></FlexGridItem>
      <FlexGridItem span={6}><Cell>6</Cell></FlexGridItem>
    </FlexGrid>
  ),
};
