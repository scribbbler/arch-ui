import React from 'react';
import { PhoneInput } from '../../../../packages/components/src/PhoneInput';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => <PhoneInput aria-label="Phone" defaultCountry="PT" defaultValue="912345678" complete />,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Holds the country and the number.',
        find: '.superui-phone-input',
      },
      {
        name: 'Country button',
        need: 'required',
        use: 'Shows the country, and opens the list.',
        find: '.superui-phone-input__country-btn',
        side: 'start',
        narrowSide: 'top',
      },
      {
        name: 'Number',
        need: 'required',
        use: 'The number, without the country code.',
        find: '.superui-phone-input__input',
        side: 'bottom',
        outline: 'words',
      },
      {
        name: 'State icon',
        need: 'optional',
        use: 'Shows a state, such as complete.',
        side: 'end',
        find: '.superui-phone-input__trailing-icon svg',
        narrowSide: 'top',
      },
    ],
  },
] satisfies AnatomyData;
