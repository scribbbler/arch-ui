import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonGroup } from '../../../../packages/components/src/ButtonGroup';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    darkPart: '.superui-button-group__item',
    show: () => (
      <ButtonGroup aria-label="View" selected={0} onChange={nothing}>
        <Button>Day</Button>
        <Button>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>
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
