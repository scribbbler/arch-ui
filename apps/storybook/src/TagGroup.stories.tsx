import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TagGroup } from '@superuikit/components';

const meta = {
  title: 'Indicators and Status/TagGroup',
  component: TagGroup,
  argTypes: {
    disabled: { control: 'boolean' },
    addLabel: { control: 'text' },
    onRemove: { action: 'onRemove' },
    onAdd: { action: 'onAdd' },
  },
} satisfies Meta<typeof TagGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const sampleTags = [
  { id: '1', label: 'React' },
  { id: '2', label: 'TypeScript', variant: 'info' as const },
  { id: '3', label: 'Storybook', variant: 'success' as const },
];

export const Default: Story = {
  args: {
    tags: sampleTags,
  },
};

export const WithAdd: Story = {
  args: {
    tags: sampleTags,
    addLabel: 'Add tag',
  },
};

export const Disabled: Story = {
  args: {
    tags: sampleTags,
    disabled: true,
  },
};

const clays = ['Stoneware', 'Porcelain', 'Earthenware', 'Raku', 'Paper clay', 'Terracotta', 'Bone china', 'Ball clay'].map(
  (label) => ({ id: label, label })
);

export const Filters: Story = {
  args: { tags: clays },
  render: () => (
    <TagGroup aria-label="Clay" selectionMode="multiple" defaultSelected={['Raku', 'Stoneware']} size="medium" tags={clays} />
  ),
};

export const OneLine: Story = {
  args: { tags: clays },
  render: () => (
    <TagGroup aria-label="Clay" selectionMode="single" defaultSelected={['Raku']} overflow="scroll" size="medium" tags={clays} />
  ),
};

export const DisabledFilters: Story = {
  args: { tags: clays },
  render: () => (
    <TagGroup aria-label="Clay" selectionMode="multiple" defaultSelected={['Raku']} disabled tags={clays} />
  ),
};
