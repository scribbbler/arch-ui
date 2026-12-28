import React from 'react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { Badge } from '../../../../packages/components/src/Badge';
import { Box } from '../../../../packages/components/src/Box';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <SegmentedControl
          aria-label="View"
          activeId="list"
          onChange={nothing}
          fullWidth
          options={[
            { id: 'list', label: 'Files', artwork: <FolderIcon filled /> },
            {
              id: 'board',
              label: 'Photos',
              description: 'By date',
              badge: <Badge>4</Badge>,
            },
            { id: 'map', label: 'Map' },
          ]}
        />
      </Box>
    ),
    parts: [
      {
        name: 'Track',
        need: 'required',
        use: 'Holds two or more segments.',
        find: '.superui-segmented-control',
      },
      {
        name: 'Selected',
        need: 'required',
        use: 'The view people see now.',
        find: '.superui-segmented-control__segment--active',
        side: 'start',
        narrowSide: 'top',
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
      {
        name: 'Badge',
        need: 'optional',
        use: 'A count or a short word.',
        find: '.superui-badge',
        side: 'top',
      },
      {
        name: 'Segment',
        need: 'required',
        use: 'Another view to choose.',
        find: '.superui-segmented-control__segment:last-of-type',
        side: 'end',
        narrowSide: 'top',
      },
    ],
  },
] satisfies AnatomyData;
