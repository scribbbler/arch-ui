import React from 'react';
import { FormatListBulletedIcon } from '@superuikit/icons/FormatListBulletedIcon';
import { Badge } from '../../../../packages/components/src/Badge';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <SegmentedControl
        aria-label="View"
        activeId="list"
        onChange={nothing}
        fullWidth
        options={[
          { id: 'list', label: 'List', artwork: <FormatListBulletedIcon /> },
          { id: 'board', label: 'Board', description: 'By status', badge: <Badge>4</Badge> },
          { id: 'map', label: 'Map' },
        ]}
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Holds two or more segments.',
        find: '.superui-segmented-control',
        side: 'top',
      },
      {
        name: 'Selected',
        need: 'required',
        use: 'The view people see now.',
        find: '.superui-segmented-control__segment--active',
        side: 'start',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Helps people tell segments apart.',
        find: '.superui-segmented-control__artwork',
        side: 'bottom',
      },
      {
        name: 'Description',
        need: 'optional',
        use: 'A few more words.',
        find: '.superui-segmented-control__description',
        side: 'bottom',
      },
      { name: 'Badge', need: 'optional', use: 'A count or a short word.', find: '.superui-badge', side: 'top' },
      {
        name: 'Segment',
        need: 'required',
        use: 'Another view to choose.',
        find: '.superui-segmented-control__segment:last-of-type',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
