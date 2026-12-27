import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, SideNavigation, type SideNavItem } from '@superuikit/components';
import { AnalyticsIcon } from '@superuikit/icons/AnalyticsIcon';
import { CreditCardIcon } from '@superuikit/icons/CreditCardIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { DraftIcon } from '@superuikit/icons/DraftIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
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
  /* As wide as a menu beside a page, with the line of the page next to it. */
  decorators: [
    (Story, { args }) => (
      <div
        style={{
          boxSizing: 'border-box',
          inlineSize: args.collapsed ? 'var(--size-media-large)' : 'var(--size-container-xsmall)',
          borderInlineEnd: 'var(--border-width-divider) solid var(--color-border-divider)',
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SideNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

const items: SideNavItem[] = [
  { itemId: 'home', title: 'Home', icon: <HomeIcon />, activeIcon: <HomeIcon filled /> },
  { itemId: 'people', title: 'People', icon: <GroupIcon />, activeIcon: <GroupIcon filled /> },
  { itemId: 'reports', title: 'Reports', icon: <AnalyticsIcon />, activeIcon: <AnalyticsIcon filled /> },
  { itemId: 'files', title: 'Files', icon: <DescriptionIcon />, activeIcon: <DescriptionIcon filled />, badge: 4 },
  { itemId: 'billing', title: 'Billing', icon: <CreditCardIcon />, activeIcon: <CreditCardIcon filled /> },
];

export const Default: Story = {
  args: { activeItemId: 'people', items },
};

export const WithBadges: Story = {
  args: {
    activeItemId: 'inbox',
    items: [
      { itemId: 'inbox', title: 'Inbox', icon: <InboxIcon />, activeIcon: <InboxIcon filled />, badge: 12 },
      { itemId: 'drafts', title: 'Drafts', icon: <DraftIcon />, activeIcon: <DraftIcon filled />, badge: 3 },
      { itemId: 'sent', title: 'Sent', icon: <SendIcon />, activeIcon: <SendIcon filled /> },
    ],
  },
};

export const Collapsed: Story = {
  args: { collapsed: true, activeItemId: 'people', items },
};

export const WithNestedItems: Story = {
  args: {
    activeItemId: 'profile',
    items: [
      items[0],
      items[1],
      {
        itemId: 'settings',
        title: 'Settings',
        icon: <SettingsIcon />,
        activeIcon: <SettingsIcon filled />,
        subNav: [
          { itemId: 'profile', title: 'Profile' },
          { itemId: 'alerts', title: 'Alerts' },
          { itemId: 'billing', title: 'Billing', disabled: true },
        ],
      },
    ],
  },
};

/** The current page is in a group, so the icon of the group shows where people are. */
export const CollapsedWithNestedItems: Story = {
  args: { ...WithNestedItems.args, collapsed: true },
};

export const WithHeaderFooter: Story = {
  args: {
    activeItemId: 'people',
    header: 'Workspace',
    footer: (
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-component-medium)' }}>
        <Avatar name="Ada Reed" size="small" />
        <span><strong>Ada Reed</strong><br />Design team</span>
      </div>
    ),
    items,
  },
};

export const LongMenu: Story = {
  args: {
    activeItemId: 'project-60',
    header: 'Workspace',
    items: Array.from({ length: 300 }, (_, index) => ({
      itemId: `project-${index}`,
      title: `Project ${index + 1}`,
      ...(index === 58 && { content: <><strong>Website</strong> for customers</> }),
    })),
  },
  render: (args) => (
    <div style={{ blockSize: '80vh' }}>
      <SideNavigation {...args} />
    </div>
  ),
};
