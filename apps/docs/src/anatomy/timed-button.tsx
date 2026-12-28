import React from 'react';
import { ButtonTimed } from '../../../../packages/components/src/ButtonTimed';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    darkPart: '.superui-button-timed',
    show: () => (
      <ButtonTimed initialTime={30} moreTime={10} isPaused onTimeout={nothing}>
        Hold my seat
      </ButtonTimed>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'The whole button. People can press it anywhere.',
        find: '.superui-button-timed',
      },
      {
        name: 'Layer',
        need: 'required',
        use: 'Moves across the button as the time runs out.',
        find: '.superui-button-timed__progress',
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
        side: 'top',
      },
      {
        name: 'More time button',
        need: 'optional',
        use: 'Adds some seconds.',
        find: '.superui-button-timed-row > .superui-button:last-child',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
