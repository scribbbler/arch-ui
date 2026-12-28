import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonGroup } from '../../../../packages/components/src/ButtonGroup';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    darkPart: '.superui-button-group__item',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <ButtonGroup aria-label="View" selected={0} onChange={nothing}>
          <Button>Day</Button>
          <Button>Week</Button>
          <Button>Month</Button>
        </ButtonGroup>
      </Box>
    ),
    parts: [
      {
        name: 'Selected button',
        need: 'optional',
        use: 'The choice that is on.',
        find: '.superui-button-group__item',
        side: 'top',
      },
      {
        name: 'Button',
        need: 'required',
        use: 'One choice or action in the group.',
        find: '.superui-button-group__item:nth-child(2)',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
