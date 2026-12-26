import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import {
  HeaderNavigation,
  HeaderNavigationLeft,
  HeaderNavigationRight,
} from '../../../../packages/components/src/HeaderNavigation';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => (
      <HeaderNavigation>
        <HeaderNavigationLeft>
          <strong>Projects</strong>
        </HeaderNavigationLeft>
        <HeaderNavigationRight>
          <Button size="compact" kind="tertiary">
            Help
          </Button>
          <Button size="compact">Sign in</Button>
        </HeaderNavigationRight>
      </HeaderNavigation>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'A row at the top of the page.',
        find: '.superui-header-navigation',
        side: 'top',
      },
      {
        name: 'Start',
        need: 'optional',
        use: 'Room for a name or a logo.',
        find: '.superui-header-navigation__left',
        side: 'start',
      },
      {
        name: 'End',
        need: 'optional',
        use: 'Room for links and buttons.',
        find: '.superui-header-navigation__right',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
