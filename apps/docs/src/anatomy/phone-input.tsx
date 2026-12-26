import React from 'react';
import { PhoneInput } from '../../../../packages/components/src/PhoneInput';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => <PhoneInput aria-label="Phone" defaultCountry="PT" defaultValue="912345678" complete />,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Holds the country and the number.',
        find: '.superui-phone-input',
        side: 'top',
      },
      {
        name: 'Country button',
        need: 'required',
        use: 'Shows the country, and opens the list.',
        find: '.superui-phone-input__country-btn',
        side: 'start',
        isJoined: true,
      },
      {
        name: 'Number',
        need: 'required',
        use: 'Adds the spaces while people type.',
        find: '.superui-phone-input__input',
        side: 'bottom',
        isJoined: true,
      },
      {
        name: 'Trailing icon',
        need: 'optional',
        use: 'Shows a state, such as complete.',
        find: '.superui-phone-input__trailing-icon',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
