import React from 'react';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Timepicker } from '../../../../packages/components/src/Timepicker';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Start time</FormLabel>
        <Timepicker allowTyping value="09:30 AM" onChange={nothing} clearable />
        <FormHelperText>Your local time.</FormHelperText>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'recommended',
        use: 'Says which time. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Input',
        need: 'required',
        use: 'Shows the time. People can type it if you let them.',
        find: '.superui-timepicker__input',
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
        name: 'Clock button',
        need: 'optional',
        use: 'Opens the list of times. It shows when people can type.',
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
