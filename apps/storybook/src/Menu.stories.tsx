import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, Menu } from '@superuikit/components';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { DriveFileMoveIcon } from '@superuikit/icons/DriveFileMoveIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';

const meta = {
  title: 'Input and Selection/Menu',
  component: Menu,
  /* As wide as a menu that a button opens. */
  decorators: [(Story) => <div style={{ inlineSize: 'min(320px, 100%)' }}><Story /></div>],
  argTypes: {
    items: { control: 'object' },
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: [
      { label: 'Edit' },
      { label: 'Duplicate' },
      { label: 'Archive' },
      { label: 'Delete' },
    ],
  },
};

export const WithIcons: Story = {
  args: {
    items: [
      { label: 'Edit', icon: <EditIcon /> },
      { label: 'Copy', icon: <ContentCopyIcon /> },
      { label: 'Move', icon: <DriveFileMoveIcon /> },
      { label: '', divider: true },
      { label: 'Delete', icon: <DeleteIcon />, danger: true },
    ],
  },
};

export const WithDisabled: Story = {
  args: {
    items: [
      { label: 'Edit' },
      { label: 'Duplicate' },
      { label: 'Delete', disabled: true },
    ],
  },
};

export const WithDivider: Story = {
  args: {
    items: [
      { label: 'Edit' },
      { label: 'Duplicate' },
      { label: '', divider: true },
      { label: 'Delete' },
    ],
  },
};

export const Account: Story = {
  args: {
    'aria-label': 'Account',
    items: [
      { label: 'Ada Reed', description: 'ada@example.com', picture: <Avatar name="Ada Reed" />, href: '#ada' },
      { label: '', divider: true },
      { label: 'Your orders', href: '#orders' },
      { label: 'Help', href: '#help', target: '_blank' },
      { label: 'Invoices', href: '#invoices', disabled: true, description: 'Only for owners' },
      { label: '', divider: true },
      { label: 'Sign out' },
    ],
  },
};

export const Searchable: Story = {
  args: {
    'aria-label': 'Projects',
    searchable: true,
    items: [
      { type: 'group', label: 'Design', items: [{ label: 'Brand colors' }, { label: 'Page layout' }] },
      { type: 'group', label: 'Sales', items: [{ label: 'Price list' }, { label: 'Customer survey' }] },
      { label: 'Share', items: [{ label: 'Copy link' }, { label: 'Send by email' }] },
    ],
  },
};

export const CompactWithASwitch: Story = {
  args: {
    density: 'compact',
    items: [
      { label: 'Reminders', type: 'checkbox', mark: 'switch', checked: true },
      { label: 'Newsletter', type: 'checkbox', mark: 'switch' },
      { label: 'All settings' },
    ],
  },
};

function SortedMenu() {
  const [items, setItems] = React.useState(['Orders', 'Calendar', 'Reports', 'Shop'].map((label) => ({ label })));
  return <Menu aria-label="Your pages" items={items} onReorder={setItems} />;
}

export const InTheirOwnOrder: Story = { render: () => <SortedMenu /> };
