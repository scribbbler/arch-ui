import React from 'react';
import { PinCode } from '../../../../packages/components/src/PinCode';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    show: () => <PinCode aria-label="Code from your message" length={4} value="24" onChange={nothing} />,
    parts: [
      { name: 'Filled box', need: 'required', use: 'Holds one digit.', find: '.superui-pincode__input', side: 'start' },
      {
        name: 'Empty box',
        need: 'required',
        use: 'Waits for the next digit.',
        find: '.superui-pincode__input:last-of-type',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
