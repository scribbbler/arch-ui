import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Inline } from '../../../../packages/components/src/Inline';
import { Skeleton } from '../../../../packages/components/src/Skeleton';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <Inline gap="spacing-component-medium" wrap={false}>
          <Skeleton variant="circular" width="48px" height="48px" />
          <Box className="docs-anatomy__grow">
            <Skeleton rows={2} />
          </Box>
        </Inline>
      </Box>
    ),
    parts: [
      {
        name: 'Shape',
        need: 'required',
        use: 'Takes the place of a picture or a button.',
        find: '.superui-skeleton--circular',
        side: 'start',
      },
      {
        name: 'Rows',
        need: 'optional',
        use: 'Take the place of text.',
        find: '.superui-skeleton--rows',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
