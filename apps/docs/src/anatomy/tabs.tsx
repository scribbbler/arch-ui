import React from 'react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { Badge } from '../../../../packages/components/src/Badge';
import { Tabs } from '../../../../packages/components/src/Tabs';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <Tabs
        aria-label="Project"
        activeValue="anatomy-files"
        onChange={nothing}
        tabs={[
          {
            value: 'anatomy-files',
            label: 'Files',
            artwork: <FolderIcon filled />,
            content: 'Three files, all up to date.',
          },
          { value: 'anatomy-map', label: 'Map', badge: <Badge>4</Badge>, content: '' },
        ]}
      />
    ),
    parts: [
      {
        name: 'Selected tab',
        need: 'required',
        use: 'Its content shows below.',
        find: '.superui-tabs__tab',
        side: 'start',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Helps people tell tabs apart.',
        find: '.superui-tabs__artwork',
        side: 'top',
      },
      { name: 'Badge', need: 'optional', use: 'A count or a short word.', find: '.superui-tabs__badge', side: 'top' },
      {
        name: 'Tab',
        need: 'required',
        use: 'Shows another part.',
        find: '.superui-tabs__tab:last-child',
        side: 'end',
        outline: 'box',
      },
      {
        name: 'Panel',
        need: 'required',
        use: 'The content of the selected tab.',
        find: '.superui-tabs__panel',
        side: 'end',
        outline: 'words',
        narrowSide: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
