import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { FolderOpenIcon } from '@superuikit/icons/FolderOpenIcon';
import { Badge, Button, TreeView, type TreeNode } from '@superuikit/components';

const meta = {
  title: 'Content Display/TreeView',
  component: TreeView,
  argTypes: {
    onToggle: { action: 'onToggle' },
    onSelect: { action: 'onSelect' },
    selectedId: { control: 'text' },
  },
} satisfies Meta<typeof TreeView>;

export default meta;
type Story = StoryObj<typeof meta>;

const defaultItems = [
  {
    id: '1',
    label: 'Documents',
    isExpanded: true,
    children: [
      { id: '1-1', label: 'Resume.pdf' },
      { id: '1-2', label: 'Cover Letter.docx' },
      {
        id: '1-3',
        label: 'Projects',
        isExpanded: false,
        children: [
          { id: '1-3-1', label: 'Project Alpha' },
          { id: '1-3-2', label: 'Project Beta' },
        ],
      },
    ],
  },
  {
    id: '2',
    label: 'Photos',
    isExpanded: false,
    children: [
      { id: '2-1', label: 'Vacation' },
      { id: '2-2', label: 'Family' },
    ],
  },
  { id: '3', label: 'Notes.txt' },
];

export const Default: Story = {
  args: {
    items: defaultItems,
  },
};

export const WithSelection: Story = {
  args: {
    items: defaultItems,
    selectedId: '1-1',
  },
  render: function WithSelectionStory(args) {
    const [selectedId, setSelectedId] = useState(args.selectedId);
    return (
      <TreeView
        {...args}
        selectedId={selectedId}
        onSelect={(id) => setSelectedId(id)}
      />
    );
  },
};

function FilesTree(props: Omit<React.ComponentProps<typeof TreeView>, 'items'>) {
  const [open, setOpen] = useState(['photos', 'events']);
  const [selected, setSelected] = useState('picnic');
  const node = (id: string, label: string, rest: Partial<TreeNode> = {}): TreeNode => ({
    id,
    label,
    isExpanded: open.includes(id),
    ...rest,
  });
  return (
    <TreeView
      aria-label="Files"
      {...props}
      selectedId={selected}
      onSelect={setSelected}
      onToggle={(id) => setOpen(open.includes(id) ? open.filter((o) => o !== id) : [...open, id])}
      items={[
        node('photos', 'Photos', {
          endEnhancer: <Badge>{12}</Badge>,
          children: [
            node('events', 'Events', {
              children: [
                node('picnic', 'Summer picnic', { endEnhancer: <Button size="xsmall" kind="tertiary">Rename</Button> }),
                node('party', 'Winter party', { endEnhancer: <Button size="xsmall" kind="tertiary">Rename</Button> }),
              ],
            }),
            node('products', 'Products'),
          ],
        }),
        node('invoices', 'Invoices', { children: [node('march', 'March')] }),
      ]}
    />
  );
}

export const Guides: Story = { args: { items: [] }, render: () => <FilesTree showGuides /> };

export const OwnIcons: Story = {
  args: { items: [] },
  render: () => <FilesTree showGuides keepClosed openIcon={<FolderOpenIcon />} closedIcon={<FolderIcon />} />,
};
