import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Menu } from '@superuikit/components';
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
