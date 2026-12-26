import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { SideNavigation } from '../../../../packages/components/src/SideNavigation';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: () => (
      <SideNavigation
        aria-label="Pages"
        activeItemId="files"
        onChange={nothing}
        header="Website"
        footer="Ada Reed"
        items={[
          { itemId: 'tasks', title: 'Tasks', icon: <CheckIcon />, badge: 4 },
          { itemId: 'files', title: 'Files', icon: <FolderIcon /> },
          { itemId: 'team', title: 'Team', icon: <GroupIcon /> },
        ]}
      />
    ),
    parts: [
      {
        name: 'Header',
        need: 'optional',
        use: 'Room for a name or a logo.',
        find: '.superui-side-navigation__header',
        side: 'end',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Helps people find an item.',
        find: '.superui-side-navigation__icon',
        side: 'start',
      },
      {
        name: 'Badge',
        need: 'optional',
        use: 'Says how many things wait there.',
        find: '.superui-side-navigation__badge',
        side: 'end',
      },
      {
        name: 'Current item',
        need: 'required',
        use: 'The page people are on.',
        find: '.superui-side-navigation__item--active',
        side: 'end',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Names the page.',
        find: '.superui-side-navigation__list > :last-child .superui-side-navigation__title',
        side: 'end',
      },
      {
        name: 'Footer',
        need: 'optional',
        use: 'Room for the account or help.',
        find: '.superui-side-navigation__footer',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
