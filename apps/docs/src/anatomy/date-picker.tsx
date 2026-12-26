import React from 'react';
import { Datepicker } from '../../../../packages/components/src/Datepicker';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Due date</FormLabel>
        <Datepicker allowTyping value={new Date(2026, 2, 12)} onChange={nothing} clearable />
        <FormHelperText>At least two days from now.</FormHelperText>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'recommended',
        use: 'Says which date. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Input',
        need: 'required',
        use: 'Shows the date. People can type it if you let them.',
        find: '.superui-datepicker__input',
        side: 'top',
      },
      {
        name: 'Clear button',
        need: 'optional',
        use: 'Empties the field.',
        find: '.superui-typed-field__end button',
        side: 'bottom',
      },
      {
        name: 'Calendar button',
        need: 'optional',
        use: 'Opens the calendar. It shows when people can type.',
        find: '.superui-typed-field__end button:last-of-type',
        side: 'end',
      },
      {
        name: 'Supporting text',
        need: 'optional',
        use: 'A hint. It comes from the form field.',
        find: '.superui-form-helper-text',
        side: 'start',
      },
    ],
  },
] satisfies AnatomyData;
