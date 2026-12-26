import React from 'react';
import { CountryPicker } from '../../../../packages/components/src/CountryPicker';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Country</FormLabel>
        <CountryPicker value="PT" onChange={nothing} />
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'recommended',
        use: 'Says what to choose. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Container',
        need: 'required',
        use: 'The box people type in.',
        find: '.superui-combobox__control',
        side: 'top',
      },
      {
        name: 'Input',
        need: 'required',
        use: 'Finds a country by name.',
        find: '.superui-combobox__input',
        side: 'bottom',
      },
      {
        name: 'Clear button',
        need: 'optional',
        use: 'Empties the field.',
        find: '.superui-combobox__clear-btn',
        side: 'bottom',
      },
      {
        name: 'Arrow',
        need: 'required',
        use: 'Opens the list of countries.',
        find: '.superui-combobox__chevron',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
