import React from 'react';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { AppNavBar } from '../../../../packages/components/src/AppNavBar';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'full',
    show: () => (
      <AppNavBar
        aria-label="Pages"
        title="Projects"
        logo={<HomeIcon />}
        items={[
          { label: 'Tasks', href: '#', active: true },
          { label: 'Team', href: '#' },
        ]}
        person={{ name: 'Mei Tanaka', items: [{ label: 'Sign out' }] }}
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Stays at the top of every page.',
        find: '.superui-app-nav-bar',
        side: 'top',
      },
      {
        name: 'Logo',
        need: 'optional',
        use: 'Shows whose site this is.',
        find: '.superui-app-nav-bar__logo',
        side: 'bottom',
      },
      {
        name: 'Name',
        need: 'optional',
        use: 'Shows whose site this is, in words.',
        find: '.superui-app-nav-bar__title',
        side: 'bottom',
      },
      {
        name: 'Current link',
        need: 'required',
        use: 'The page people are on.',
        find: '.superui-app-nav-bar__item--active',
        side: 'bottom',
      },
      {
        name: 'Account button',
        need: 'optional',
        use: 'Opens a menu with account actions.',
        find: '.superui-app-nav-bar__person',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
