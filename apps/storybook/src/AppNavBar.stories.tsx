import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AppNavBar, Button } from '@superuikit/components';
import { DashboardIcon } from '@superuikit/icons/DashboardIcon';
import { DeployedCodeIcon } from '@superuikit/icons/DeployedCodeIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';

const meta = {
  title: 'Navigation/AppNavBar',
  component: AppNavBar,
  argTypes: {
    title: { control: 'text' },
    items: { control: 'object' },
  },
} satisfies Meta<typeof AppNavBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const person = {
  name: 'Ada Reed',
  items: [{ label: 'Your account' }, { label: 'Sign out' }],
};

export const Default: Story = {
  args: {
    title: 'Workspace',
    hasPhoneMenu: true,
    items: [
      { label: 'Home', href: '#', active: true },
      { label: 'Files', href: '#files' },
      { label: 'Team', href: '#team' },
    ],
    person,
  },
};

export const WithLogo: Story = {
  args: {
    logo: <DeployedCodeIcon />,
    title: 'Workspace',
    hasPhoneMenu: true,
    items: [
      { label: 'Product', href: '#', active: true },
      { label: 'Pricing', href: '#pricing' },
    ],
    userInfo: <Button size="small">Sign in</Button>,
  },
};

export const WithActiveItem: Story = {
  args: {
    title: 'Workspace',
    hasPhoneMenu: true,
    items: [
      { label: 'Overview', href: '#', active: true, icon: <DashboardIcon size={20} />, activeIcon: <DashboardIcon filled size={20} /> },
      { label: 'Files', href: '#files', icon: <DescriptionIcon size={20} />, activeIcon: <DescriptionIcon filled size={20} /> },
      { label: 'Team', href: '#team', icon: <GroupIcon size={20} />, activeIcon: <GroupIcon filled size={20} /> },
    ],
  },
};

export const WithMenus: Story = {
  /* As wide as the window, because an app has its bar over the whole page. */
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 'min(960px, 100vw - 48px)', marginInlineStart: 'calc((100% - min(960px, 100vw - 48px)) / 2)' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    logo: <DeployedCodeIcon />,
    title: 'Workspace',
    hasPhoneMenu: true,
    items: [
      { label: 'Home', href: '#', active: true },
      {
        label: 'Finance',
        items: [
          { label: 'Invoices', href: '#invoices', description: 'Sent, paid and overdue' },
          { label: 'Reports', href: '#reports', description: 'Sales for every month' },
        ],
      },
      { label: 'Team', href: '#team' },
    ],
    person: { name: 'Ada Reed', description: 'Design team', items: [{ label: 'Your orders' }, { label: 'Sign out' }] },
  },
};

/** The items don't fit beside the name of the person, so they go into the menu on any screen. */
export const LittleRoom: Story = {
  args: WithMenus.args,
};
