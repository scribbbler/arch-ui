import { useState } from 'react';
import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { BottomNavigation } from '@superuikit/components';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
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

export const MorePlaces: Story = {
  args: {
    maxItems: 4,
    items: [
      { key: 'home', label: 'Home', icon: <HomeIcon />, activeIcon: <HomeIcon filled /> },
      { key: 'search', label: 'Search', icon: <SearchIcon /> },
      { key: 'notifications', label: 'Alerts', icon: <NotificationsIcon />, badge: 3 },
      { key: 'profile', label: 'Profile', icon: <PersonIcon />, badge: true },
      { key: 'files', label: 'Files', icon: <FolderIcon /> },
    ],
  },
  render: function Render(args) {
    const [activeKey, setActiveKey] = useState('home');
    return <BottomNavigation {...args} activeKey={activeKey} onChange={setActiveKey} />;
  },
};
