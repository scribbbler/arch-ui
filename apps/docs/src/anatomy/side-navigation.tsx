import React from 'react';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { SettingsIcon } from '@superuikit/icons/SettingsIcon';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Inline } from '../../../../packages/components/src/Inline';
import { SideNavigation } from '../../../../packages/components/src/SideNavigation';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'xsmall',
    show: () => (
      <div className="docs-anatomy__edged">
        <SideNavigation
          aria-label="Pages"
          activeItemId="projects"
          onChange={nothing}
          header="Website team"
          footer={
            <Inline gap="spacing-component-small">
              <Avatar name="Ada Reed" size="small" />
              <strong>Ada Reed</strong>
            </Inline>
          }
          items={[
            { itemId: 'home', title: 'Home', icon: <HomeIcon /> },
            { itemId: 'projects', title: 'Projects', icon: <FolderIcon />, activeIcon: <FolderIcon filled /> },
            { itemId: 'messages', title: 'Messages', icon: <MailIcon />, badge: 4 },
            { itemId: 'reports', title: 'Reports', icon: <DescriptionIcon /> },
            { itemId: 'team', title: 'Team', icon: <GroupIcon /> },
            { itemId: 'settings', title: 'Settings', icon: <SettingsIcon /> },
          ]}
        />
      </div>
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
        name: 'Current item',
        need: 'required',
        use: 'The page people are on.',
        find: '.superui-side-navigation__item--active',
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
