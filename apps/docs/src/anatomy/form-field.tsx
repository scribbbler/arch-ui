import React from 'react';
import {
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
} from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Link } from '../../../../packages/components/src/Link';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl required invalid>
        <FormLabel endContent={<Link href="#">Help</Link>}>Work email</FormLabel>
        <Input defaultValue="ada@example" />
        <FormHelperText>We send the invite here.</FormHelperText>
        <FormErrorMessage>Add the end, such as .com.</FormErrorMessage>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'required',
        use: 'Says what the field is for.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'End content',
        need: 'optional',
        use: 'A link or a count beside the label.',
        find: '.superui-form-label-row__end',
        side: 'end',
      },
      {
        name: 'Control',
        need: 'required',
        use: 'An input, a select or another field.',
        find: '.superui-input',
        side: 'end',
      },
      {
        name: 'Supporting text',
        need: 'optional',
        use: 'A hint that stays in view.',
        find: '.superui-form-helper-text',
        side: 'start',
      },
      {
        name: 'Error message',
        need: 'optional',
        use: 'Says what is wrong and how to fix it.',
        find: '.superui-form-error-message',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
