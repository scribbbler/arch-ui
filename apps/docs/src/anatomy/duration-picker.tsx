import React from 'react';
import { DurationPicker } from '../../../../packages/components/src/DurationPicker';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Meeting length</FormLabel>
        <DurationPicker value={90} onChange={nothing} />
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'required',
        use: 'Says what takes this long. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Container',
        need: 'required',
        use: 'Holds all the parts of the time.',
        find: '.superui-duration-picker__box',
      },
      {
        name: 'Number',
        need: 'required',
        use: 'People type or step the number.',
        find: '.superui-duration-picker__input',
        side: 'bottom',
        outline: 'words',
      },
      {
        name: 'Unit',
        need: 'required',
        use: 'Says what the number counts.',
        side: 'bottom',
        find: '.superui-duration-picker__part:nth-child(2) .superui-duration-picker__unit',
      },
    ],
  },
] satisfies AnatomyData;
