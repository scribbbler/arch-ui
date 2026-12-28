import React from 'react';
import { Stepper } from '../../../../packages/components/src/Stepper';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    show: () => <Stepper aria-label="Seats" value={2} onChange={nothing} />,
    parts: [
      {
        name: 'Minus button',
        need: 'required',
        use: 'Lowers the number.',
        find: '.superui-stepper__button--minus',
        side: 'start',
        isJoined: true,
      },
      {
        name: 'Value',
        need: 'required',
        use: 'The number now.',
        find: '.superui-stepper__value',
        side: 'top',
      },
      {
        name: 'Plus button',
        need: 'required',
        use: 'Raises the number.',
        find: '.superui-stepper__button--plus',
        side: 'end',
        isJoined: true,
      },
    ],
  },
] satisfies AnatomyData;
