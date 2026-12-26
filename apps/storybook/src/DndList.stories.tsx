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
    'aria-label': 'Reorderable list',
    items: [
      { id: '1', label: 'First item' },
      { id: '2', label: 'Second item' },
      { id: '3', label: 'Third item' },
    ],
  },
};

export const Removable: Story = {
  args: {
    'aria-label': 'Reorderable list',
    removable: true,
    items: [
      { id: '1', label: 'Task A' },
      { id: '2', label: 'Task B' },
      { id: '3', label: 'Task C' },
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
