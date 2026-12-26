import React from 'react';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Email</FormLabel>
        <Input leftElement={<MailIcon />} clearable complete defaultValue="ada@example.com" />
        <FormHelperText>We send the receipt here.</FormHelperText>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'recommended',
        use: 'Says what to type. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      { name: 'Container', need: 'required', use: 'The box people type in.', find: '.superui-input', side: 'top' },
      {
        name: 'Leading icon',
        need: 'optional',
        use: 'Hints at what to type.',
        find: '.superui-input__element--left',
        side: 'start',
      },
      { name: 'Clear button', need: 'optional', use: 'Empties the field.', find: '.superui-input__clear', side: 'top' },
      {
        name: 'Trailing icon',
        need: 'optional',
        use: 'Shows a state, such as complete.',
        find: '.superui-input__element--right',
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
