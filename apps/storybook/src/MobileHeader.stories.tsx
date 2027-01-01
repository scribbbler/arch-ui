import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { List, ListItem, ListItemLabel, MobileHeader } from '@superuikit/components';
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

/** A main page has no way back, so the title starts at the edge of the page. */
export const WithoutBackButton: Story = {
  args: {
    title: 'Orders',
    actions: [{ label: 'More', icon: <MoreVertIcon />, onClick: () => {} }],
  },
};

export const TwoActions: Story = {
  args: {
    title: 'Edit photo',
    onBack: () => {},
    actions: [
      { label: 'More', icon: <MoreVertIcon />, onClick: () => {} },
      { label: 'Save', onClick: () => {} },
    ],
  },
};

export const LargeTitle: Story = {
  args: { title: 'Your orders', titleSize: 'large', onBack: () => {} },
  render: (args) => (
    <div>
      <MobileHeader {...args} />
      <List>
        {Array.from({ length: 20 }, (_, index) => (
          <ListItem key={index} endEnhancer={index < 2 ? 'On its way' : 'Delivered'}>
            <ListItemLabel description={index % 4 ? `${1 + (index % 4)} items` : "1 item"}>Order {1020 - index}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    </div>
  ),
};

export const Floating: Story = {
  args: { title: 'Cafés near you', isFloating: true, onBack: () => {} },
};
