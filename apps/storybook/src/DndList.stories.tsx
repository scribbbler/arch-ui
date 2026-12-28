import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DndList } from '@superuikit/components';

interface DndItem {
  id: string;
  label: React.ReactNode;
}

function DndListDemo(props: React.ComponentProps<typeof DndList>) {
  const [items, setItems] = useState<DndItem[]>(props.items ?? []);
  return <DndList {...props} items={items} onChange={setItems} />;
}

const meta = {
  title: 'Input and Selection/DndList',
  component: DndList,
  render: (args) => <DndListDemo {...args} />,
  argTypes: {
    removable: { control: 'boolean' },
  },
} satisfies Meta<typeof DndList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    'aria-label': 'Your pages',
    items: [
      { id: '1', label: 'Overview' },
      { id: '2', label: 'Orders' },
      { id: '3', label: 'Reports' },
    ],
  },
};

export const Removable: Story = {
  args: {
    'aria-label': 'Tasks',
    removable: true,
    items: [
      { id: '1', label: 'Write a draft' },
      { id: '2', label: 'Add photos' },
      { id: '3', label: 'Ask for a review' },
    ],
  },
};

const steps = [
  { id: 'draft', label: 'Write a draft' },
  { id: 'photos', label: 'Add photos' },
  { id: 'links', label: 'Check the links' },
  { id: 'review', label: 'Ask for a review' },
  { id: 'publish', label: 'Publish the page' },
];

export const MoveButtons: Story = {
  render: () => <DndListDemo aria-label="Steps" items={steps} hasMoveButtons removable />,
};

export const LongList: Story = {
  render: () => (
    <DndListDemo aria-label="Files" items={Array.from({ length: 24 }, (_, i) => ({ id: String(i), label: `File ${i + 1}` }))} />
  ),
};
