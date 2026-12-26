import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SideNavigation } from '@superuikit/components';
import { BarChartIcon } from '@superuikit/icons/BarChartIcon';
import { DashboardIcon } from '@superuikit/icons/DashboardIcon';
import { DraftIcon } from '@superuikit/icons/DraftIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { InboxIcon } from '@superuikit/icons/InboxIcon';
import { SendIcon } from '@superuikit/icons/SendIcon';
import { SettingsIcon } from '@superuikit/icons/SettingsIcon';

const meta = {
  title: 'Navigation/SideNavigation',
  component: SideNavigation,
  argTypes: {
    activeItemId: { control: 'text' },
    collapsed: { control: 'boolean' },
  },
} satisfies Meta<typeof SideNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    activeItemId: 'home',
    items: [
      { itemId: 'home', title: 'Home', icon: <HomeIcon filled /> },
      { itemId: 'dashboard', title: 'Dashboard', icon: <DashboardIcon /> },
      { itemId: 'settings', title: 'Settings', icon: <SettingsIcon /> },
    ],
  },
};

export const WithBadges: Story = {
  args: {
    activeItemId: 'inbox',
    items: [
      { itemId: 'inbox', title: 'Inbox', icon: <InboxIcon filled />, badge: 12 },
      { itemId: 'sent', title: 'Sent', icon: <SendIcon />, badge: 0 },
      { itemId: 'drafts', title: 'Drafts', icon: <DraftIcon />, badge: 3 },
    ],
  },
};

export const Collapsed: Story = {
  args: {
    collapsed: true,
    activeItemId: 'home',
    items: [
      { itemId: 'home', title: 'Home', icon: <HomeIcon filled /> },
      { itemId: 'dashboard', title: 'Dashboard', icon: <DashboardIcon /> },
      { itemId: 'settings', title: 'Settings', icon: <SettingsIcon /> },
    ],
  },
};

export const WithNestedItems: Story = {
  args: {
    activeItemId: 'profile',
    items: [
      { itemId: 'home', title: 'Home', icon: <HomeIcon /> },
      {
        itemId: 'settings',
        title: 'Settings',
        icon: <SettingsIcon />,
        subNav: [
          { itemId: 'profile', title: 'Profile' },
          { itemId: 'account', title: 'Account' },
          { itemId: 'billing', title: 'Billing' },
        ],
      },
    ],
  },
};

export const WithHeaderFooter: Story = {
  args: {
    activeItemId: 'home',
    header: <div><strong>Acme Corp</strong></div>,
    footer: <div><small>v1.0.0</small></div>,
    items: [
      { itemId: 'home', title: 'Home', icon: <HomeIcon filled /> },
      { itemId: 'reports', title: 'Reports', icon: <BarChartIcon /> },
    ],
  },
};

export const LongMenu: Story = {
  args: {
    activeItemId: 'project-60',
    header: <strong>Workspace</strong>,
    items: Array.from({ length: 300 }, (_, index) => ({
      itemId: `project-${index}`,
      title: `Project ${index + 1}`,
      ...(index === 58 && { content: <><strong>Website</strong> for customers</> }),
    })),
  },
  render: (args) => (
    <div style={{ blockSize: '80vh', inlineSize: '16rem' }}>
      <SideNavigation {...args} />
    </div>
  ),
};
