import React from 'react';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Select } from '../../../../packages/components/src/Select';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Role</FormLabel>
        <Select defaultValue="editor" complete>
          <option value="editor">Editor</option>
        </Select>
        <FormHelperText>You can change it later.</FormHelperText>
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
        use: 'Shows the choice, and opens the list.',
        find: '.superui-select',
        side: 'top',
      },
      {
        name: 'Trailing icon',
        need: 'optional',
        use: 'Shows a state, such as complete.',
        find: '.superui-select__trailing-icon',
        side: 'bottom',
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
