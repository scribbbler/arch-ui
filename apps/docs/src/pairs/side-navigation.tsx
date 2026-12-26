import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { SideNavigation } from '../../../../packages/components/src/SideNavigation';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <SideNavigation
          aria-label="Project"
          activeItemId="files"
          items={[
            { itemId: 'tasks', title: 'Tasks', icon: <CheckIcon /> },
            { itemId: 'files', title: 'Files', icon: <FolderIcon />, activeIcon: <FolderIcon filled /> },
            { itemId: 'team', title: 'Team', icon: <GroupIcon /> },
          ]}
        />
      ),
      reason: 'All places have an icon.',
    },
    dont: {
      show: () => (
        <SideNavigation
          aria-label="Project"
          activeItemId="files"
          items={[
            { itemId: 'tasks', title: 'Tasks' },
            { itemId: 'files', title: 'Files', icon: <FolderIcon />, activeIcon: <FolderIcon filled /> },
            { itemId: 'team', title: 'Team' },
          ]}
        />
      ),
      reason: 'One icon makes the names jump.',
    },
  },
] satisfies Pair[];
