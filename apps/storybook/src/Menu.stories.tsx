import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, Menu } from '@superuikit/components';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { DriveFileMoveIcon } from '@superuikit/icons/DriveFileMoveIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';

const meta = {
  title: 'Input and Selection/Menu',
  component: Menu,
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
      { label: 'Mia Okafor', description: 'mia@kilnstreet.example', picture: <Avatar name="Mia Okafor" />, href: '#mia' },
      { label: '', divider: true },
      { label: 'Your bookings', href: '#bookings' },
      { label: 'Help', href: '#help', target: '_blank' },
      { label: 'Invoices', href: '#invoices', disabled: true, description: 'Only for owners' },
      { label: '', divider: true },
      { label: 'Sign out' },
    ],
  },
};

export const Searchable: Story = {
  args: {
    'aria-label': 'Classes',
    searchable: true,
    items: [
      { type: 'group', label: 'Wheel', items: [{ label: 'Wheel for beginners' }, { label: 'Raku firing' }] },
      { type: 'group', label: 'By hand', items: [{ label: 'Pinch pots' }, { label: 'Coil vases' }] },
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
  const [items, setItems] = React.useState(['Classes', 'Kiln times', 'Glazes', 'Shop'].map((label) => ({ label })));
  return <Menu aria-label="Your pages" items={items} onReorder={setItems} />;
}

export const InTheirOwnOrder: Story = { render: () => <SortedMenu /> };
