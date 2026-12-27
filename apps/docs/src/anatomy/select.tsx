import React from 'react';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Select } from '../../../../packages/components/src/Select';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'small',
    show: () => (
      <FormControl className="docs-anatomy__flush">
        <FormLabel>Label</FormLabel>
        <Select defaultValue="choice" complete>
          <option value="choice">Choice</option>
        </Select>
        <FormHelperText>Supporting text</FormHelperText>
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'required',
        use: 'Says what to choose. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Container',
        need: 'required',
        use: 'Shows the choice, and opens the list.',
        find: '.superui-select',
      },
      {
        name: 'State icon',
        need: 'optional',
        use: 'Shows that the field is busy, done or not right.',
        find: '.superui-select__trailing-icon',
        side: 'top',
      },
      {
        name: 'Arrow',
        need: 'required',
        use: 'Says that a list opens.',
        find: '.superui-select__chevron',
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
