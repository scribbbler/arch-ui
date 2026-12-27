import React from 'react';
import { ButtonTimed } from '../../../../packages/components/src/ButtonTimed';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    darkPart: '.superui-button-timed',
    show: () => (
      <ButtonTimed initialTime={30} isPaused onTimeout={nothing}>
        Confirm order
      </ButtonTimed>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Fills up as time runs out.',
        find: '.superui-button-timed',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Says what the button does.',
        find: '.superui-button-timed__label',
        side: 'start',
      },
      {
        name: 'Time left',
        need: 'required',
        use: 'Counts down to zero.',
        find: '.superui-button-timed__timer',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
