import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MobileHeader } from '@superuikit/components';
import { MoreVertIcon } from '@superuikit/icons/MoreVertIcon';

const meta = {
  title: 'Navigation/MobileHeader',
  component: MobileHeader,
  argTypes: {
    title: { control: 'text' },
    backLabel: { control: 'text' },
  },
} satisfies Meta<typeof MobileHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Settings',
    onBack: () => {},
  },
};

export const WithAction: Story = {
  args: {
    title: 'Profile',
    onBack: () => {},
    actionIcon: <MoreVertIcon aria-label="More" />,
    onAction: () => {},
  },
};

export const TwoActions: Story = {
  args: {
    title: 'Edit the bowl',
    onBack: () => {},
    actions: [
      { label: 'More', icon: <MoreVertIcon />, onClick: () => {} },
      { label: 'Save', onClick: () => {} },
    ],
  },
};

export const LargeTitle: Story = {
  args: { title: 'Your classes', titleSize: 'large', onBack: () => {} },
  render: (args) => (
    <div>
      <MobileHeader {...args} />
      {Array.from({ length: 40 }, (_, index) => (
        <p key={index}>Class {index + 1}</p>
      ))}
    </div>
  ),
};

export const Floating: Story = {
  args: { title: 'Kilns near you', isFloating: true, onBack: () => {} },
};
