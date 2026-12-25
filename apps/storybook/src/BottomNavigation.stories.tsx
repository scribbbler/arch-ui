import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { BottomNavigation } from '@superuikit/components';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';

const meta = {
  title: 'Navigation/BottomNavigation',
  component: BottomNavigation,
  argTypes: {
    activeKey: { control: 'text' },
  },
} satisfies Meta<typeof BottomNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    activeKey: 'home',
    items: [
      { key: 'home', label: 'Home', icon: <HomeIcon filled /> },
      { key: 'search', label: 'Search', icon: <SearchIcon /> },
      { key: 'profile', label: 'Profile', icon: <PersonIcon /> },
    ],
  },
};

export const FourItems: Story = {
  args: {
    activeKey: 'home',
    items: [
      { key: 'home', label: 'Home', icon: <HomeIcon filled /> },
      { key: 'search', label: 'Search', icon: <SearchIcon /> },
      { key: 'notifications', label: 'Alerts', icon: <NotificationsIcon /> },
      { key: 'profile', label: 'Profile', icon: <PersonIcon /> },
    ],
  },
};
