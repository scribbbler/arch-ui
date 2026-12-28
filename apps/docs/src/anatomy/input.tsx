import React from 'react';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { FormControl, FormCounter, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Stack } from '../../../../packages/components/src/Stack';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'With label and supporting text',
    width: 'small',
    scale: 'small',
    show: () => (
      <FormControl className="docs-anatomy__flush">
        <FormLabel endContent={<FormCounter count={0} max={25} />}>Label</FormLabel>
        <Input placeholder="Placeholder" />
        <FormHelperText>Supporting text</FormHelperText>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'required',
        use: 'Says what to type. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      { name: 'Container', need: 'required', use: 'The box people type in.', find: '.superui-input' },
      {
        name: 'Character count',
        need: 'optional',
        use: 'Says how much room is left. It comes from the form field.',
        find: '.superui-form-label-row__end',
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
  {
    caption: 'Leading content',
    width: 'xxsmall',
    scale: 'small',
    show: () => (
      <Stack gap="spacing-component-large">
        <Input leftElement={<MailIcon />} aria-label="Email" placeholder="Placeholder" />
        <Input leftElement="€" aria-label="Price" placeholder="Placeholder" />
      </Stack>
    ),
    parts: [
      {
        name: 'Leading icon',
        need: 'optional',
        use: 'Hints at what to type.',
        find: ':first-child > .superui-input__element--left',
        side: 'start',
      },
      {
        name: 'Prefix',
        need: 'optional',
        use: 'A sign before the text, such as a currency.',
        find: ':last-child > .superui-input__element--left',
        side: 'start',
      },
    ],
  },
  {
    caption: 'Trailing content',
    width: 'xxsmall',
    scale: 'small',
    show: () => (
      <Stack gap="spacing-component-large">
        <Input rightElement="kg" aria-label="Weight" placeholder="Placeholder" />
        <Input clearable aria-label="Name" defaultValue="Text" />
        <Input type="password" revealable aria-label="Password" defaultValue="lake-9" />
        <Input complete aria-label="Email" defaultValue="Text" />
        <Input loading aria-label="City" defaultValue="Text" />
      </Stack>
    ),
    parts: [
      {
        name: 'Suffix',
        need: 'optional',
        use: 'A sign after the text, such as a unit.',
        find: ':nth-child(1) > .superui-input__element--right',
        side: 'end',
      },
      { name: 'Clear button', need: 'optional', use: 'Empties the field.', find: '.superui-input__clear', side: 'end' },
      {
        name: 'Show button',
        need: 'optional',
        use: 'Shows the password that people type.',
        find: '.superui-input__reveal',
        side: 'end',
      },
      {
        name: 'State icon',
        need: 'optional',
        use: 'Says that the text is right, or that something is missing.',
        find: ':nth-child(4) > .superui-input__element--right',
        side: 'end',
      },
      {
        name: 'Spinner',
        need: 'optional',
        use: 'Shows that the field is busy.',
        find: ':nth-child(5) > .superui-input__element--right',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
