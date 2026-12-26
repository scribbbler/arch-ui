import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AppNavBar } from '@superuikit/components';
import { DashboardIcon } from '@superuikit/icons/DashboardIcon';
import { DeployedCodeIcon } from '@superuikit/icons/DeployedCodeIcon';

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

export const Default: Story = {
  args: {
    title: 'My Application',
    items: [
      { label: 'Home', href: '#', active: true },
      { label: 'Dashboard', href: '#' },
      { label: 'Settings', href: '#' },
    ],
    userInfo: <span>John Doe</span>,
  },
};

export const WithLogo: Story = {
  args: {
    logo: <DeployedCodeIcon />,
    title: 'Acme Corp',
    items: [
      { label: 'Home', href: '#', active: true },
      { label: 'Products', href: '#' },
    ],
  },
};

export const WithActiveItem: Story = {
  args: {
    title: 'App',
    items: [
      { label: 'Home', href: '#' },
      { label: 'Dashboard', href: '#', active: true, icon: <DashboardIcon filled size={20} /> },
      { label: 'Reports', href: '#' },
    ],
    userInfo: <span>Jane</span>,
  },
};

export const WithMenus: Story = {
  args: {
    logo: <DeployedCodeIcon />,
    title: 'Kiln Street',
    hasPhoneMenu: true,
    items: [
      { label: 'Home', href: '#', active: true },
      {
        label: 'Classes',
        items: [
          { label: 'Raku', href: '#raku', description: 'Hot, fast and smoky' },
          { label: 'Glazing', href: '#glazing', description: 'Color for your bowls' },
        ],
      },
      { label: 'Teachers', href: '#teachers' },
    ],
    person: { name: 'Ada Clay', description: 'Kiln Street, North', items: [{ label: 'Your bookings' }, { label: 'Sign out' }] },
  },
};
