import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Badge, MenuButton } from '@superuikit/components';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';

const items = [
  { label: 'Edit class', icon: <EditIcon />, detail: 'E' },
  { label: 'Copy class', icon: <ContentCopyIcon />, description: 'Same day, next week' },
  { label: 'Share', icon: <ShareIcon />, badge: <Badge size="sm">2</Badge>, items: [{ label: 'Copy link' }, { label: 'Send by email' }] },
  { label: '', divider: true },
  { label: 'Cancel class', icon: <DeleteIcon />, danger: true },
];

const meta = {
  title: 'Input and Selection/MenuButton',
  component: MenuButton,
  args: { items, children: 'Actions' },
  argTypes: {
    position: { control: 'inline-radio', options: ['bottom', 'top'] },
    align: { control: 'inline-radio', options: ['start', 'end'] },
  },
} satisfies Meta<typeof MenuButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const IconOnly: Story = {
  args: { children: <MoreHorizIcon />, 'aria-label': 'More for Raku firing', showArrow: false, shape: 'circle' },
};

export const OnOffAndChooseOne: Story = {
  render: function View(args) {
    const [photos, setPhotos] = useState(true);
    const [sort, setSort] = useState('Day');
    return (
      <MenuButton
        {...args}
        items={[
          { type: 'checkbox', label: 'Show photos', checked: photos, onSelect: () => setPhotos(!photos) },
          { label: '', divider: true },
          {
            type: 'group',
            label: 'Sort by',
            items: ['Day', 'Teacher', 'Price'].map((label) => ({
              type: 'radio' as const,
              label,
              checked: label === sort,
              onSelect: () => setSort(label),
            })),
          },
        ]}
      >
        View
      </MenuButton>
    );
  },
};

export const Long: Story = {
  args: { children: 'Teacher', items: Array.from({ length: 30 }, (_, index) => ({ label: `Teacher ${index + 1}` })) },
};

export const Empty: Story = { args: { children: 'Saved searches', items: [], labels: { empty: 'No saved searches' } } };
