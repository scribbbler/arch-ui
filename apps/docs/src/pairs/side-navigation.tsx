import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { SettingsIcon } from '@superuikit/icons/SettingsIcon';
import { SideNavigation, type SideNavItem } from '../../../../packages/components/src/SideNavigation';
import type { Pair, PairGroups } from '../components/Pairs';

/** The name is for screen readers. Every menu on the page has another one. */
const show = (name: string, activeItemId: string, items: SideNavItem[]) =>
  function Menu() {
    return <SideNavigation aria-label={name} activeItemId={activeItemId} items={items} />;
  };

/** Places without icons, with the title as their id. */
const makeItems = (...titles: string[]): SideNavItem[] => titles.map((title) => ({ itemId: title, title }));

const showSpace = (isEveryFilled: boolean) =>
  show(
    isEveryFilled ? 'Only filled icons' : 'Outlined icons',
    'files',
    [
      { itemId: 'files', title: 'Files', Icon: FolderIcon },
      { itemId: 'notes', title: 'Notes', Icon: DescriptionIcon },
      { itemId: 'settings', title: 'Settings', Icon: SettingsIcon },
    ].map(({ Icon, ...item }) => ({ ...item, icon: <Icon filled={isEveryFilled} />, activeIcon: <Icon filled /> })),
  );

export default [
  {
    isFull: true,
    do: {
      show: show('All places with icons', 'files', [
        { itemId: 'tasks', title: 'Tasks', icon: <CheckIcon /> },
        { itemId: 'files', title: 'Files', icon: <FolderIcon />, activeIcon: <FolderIcon filled /> },
        { itemId: 'team', title: 'Team', icon: <GroupIcon /> },
      ]),
      reason: 'All places have an icon.',
    },
    dont: {
      show: show('One place with an icon', 'files', [
        { itemId: 'tasks', title: 'Tasks' },
        { itemId: 'files', title: 'Files', icon: <FolderIcon />, activeIcon: <FolderIcon filled /> },
        { itemId: 'team', title: 'Team' },
      ]),
      reason: 'One icon makes the names jump.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Two levels', 'Members', [
        { itemId: 'settings', title: 'Settings', subNav: makeItems('Members', 'Roles', 'Billing') },
        ...makeItems('Help'),
      ]),
      reason: 'One press on the group shows all three places.',
    },
    dont: {
      show: show('Four levels', 'Editors', [
        {
          itemId: 'settings',
          title: 'Settings',
          subNav: [
            {
              itemId: 'members',
              title: 'Members',
              subNav: [{ itemId: 'roles', title: 'Roles', subNav: makeItems('Editors') }],
            },
          ],
        },
        ...makeItems('Help'),
      ]),
      reason: 'People open group after group, and forget where the page was.',
    },
  },
  {
    isFull: true,
    do: { show: showSpace(false), reason: 'One filled icon shows at a glance where people are.' },
    dont: { show: showSpace(true), reason: 'All icons are filled, so they say nothing about the current page.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: {
        show: show('Short names', 'Orders', makeItems('Orders', 'Returns', 'Customers')),
        reason: 'The first word tells the places apart.',
      },
      dont: {
        show: show('Long names', 'Overview of all orders', makeItems('Overview of all orders', 'Overview of all returns', 'Overview of all customers')),
        reason: 'All start the same. In a narrow menu, the word that matters is cut off.',
      },
    },
  ],
  'Group names': [
    {
      isFull: true,
      do: {
        show: show('A group with a clear name', 'Invoices', [
          ...makeItems('Projects'),
          { itemId: 'money', title: 'Money', subNav: makeItems('Invoices', 'Receipts') },
        ]),
        reason: 'The name says what the pages share, so people know where to look.',
      },
      dont: {
        show: show('A group with a vague name', 'Invoices', [
          ...makeItems('Projects'),
          { itemId: 'other', title: 'Other', subNav: makeItems('Invoices', 'Receipts') },
        ]),
        reason: 'Anything could be in “Other”. People open it last.',
      },
    },
  ],
};
