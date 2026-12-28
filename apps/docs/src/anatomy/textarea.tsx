import React from 'react';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Textarea } from '../../../../packages/components/src/Textarea';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Message</FormLabel>
        <Textarea rows={3} clearable complete defaultValue="See you at the meeting on Friday." />
        <FormHelperText>Your team can read this.</FormHelperText>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'required',
        use: 'Says what to write. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Container',
        need: 'required',
        use: 'The box people type in.',
        find: 'textarea',
      },
      {
        name: 'Clear button',
        need: 'optional',
        use: 'Empties the field.',
        find: '.superui-textarea__clear',
        side: 'top',
      },
      {
        name: 'State icon',
        need: 'optional',
        use: 'Shows a state, such as complete.',
        find: '.superui-textarea__trailing-icon',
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
