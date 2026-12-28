import React from 'react';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { BottomNavigation } from '../../../../packages/components/src/BottomNavigation';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <BottomNavigation
        aria-label="App"
        activeKey="home"
        onChange={nothing}
        items={[
          { key: 'home', label: 'Home', icon: <HomeIcon filled /> },
          { key: 'messages', label: 'Messages', icon: <MailIcon />, badge: 3 },
          { key: 'account', label: 'Account', icon: <PersonIcon /> },
        ]}
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Stays at the bottom of a phone screen.',
        find: '.superui-bottom-navigation',
      },
      {
        name: 'Current item',
        need: 'required',
        use: 'The part of the app people are in.',
        find: '.superui-bottom-navigation__item',
        side: 'start',
      },
      {
        name: 'Icon',
        need: 'required',
        use: 'Helps people find an item.',
        find: '.superui-bottom-navigation__item:last-child .superui-bottom-navigation__icon',
        side: 'top',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Names the item.',
        find: '.superui-bottom-navigation__item:last-child .superui-bottom-navigation__label',
        side: 'bottom',
      },
      {
        name: 'Badge',
        need: 'optional',
        use: 'Says how many things are new.',
        find: '.superui-bottom-navigation__badge',
        side: 'top',
      },
    ],
  },
] satisfies AnatomyData;
