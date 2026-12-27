import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'xlarge',
    darkPart: '.superui-toggle__thumb',
    show: () => (
      <Toggle checked={false} onChange={nothing} onIcon={<CheckIcon />} offIcon={<CloseIcon />}>
        Email
      </Toggle>
    ),
    parts: [
      {
        name: 'Track',
        need: 'required',
        use: 'Its color shows if the setting is on.',
        find: '.superui-toggle__track',
        side: 'start',
      },
      {
        name: 'Thumb',
        need: 'required',
        use: 'Its place shows if the setting is on.',
        find: '.superui-toggle__thumb',
        side: 'top',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows on and off without color.',
        find: '.superui-toggle__icon--off',
        side: 'bottom',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Says what the setting does.',
        find: '.superui-toggle__label',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
