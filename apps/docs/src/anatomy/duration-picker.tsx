import React from 'react';
import { DurationPicker } from '../../../../packages/components/src/DurationPicker';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FormControl>
        <FormLabel>Meeting length</FormLabel>
        <DurationPicker value={90} onChange={nothing} />
      </FormControl>
    ),
    parts: [
      {
        name: 'Label',
        need: 'recommended',
        use: 'Says what takes this long. It comes from the form field.',
        find: '.superui-form-label',
        side: 'start',
      },
      {
        name: 'Container',
        need: 'required',
        use: 'Holds all the parts of the time.',
        find: '.superui-duration-picker__box',
        side: 'top',
      },
      {
        name: 'Number',
        need: 'required',
        use: 'People type or step the number.',
        find: '.superui-duration-picker__input',
        side: 'bottom',
      },
      {
        name: 'Unit',
        need: 'required',
        use: 'Says what the number counts.',
        find: '.superui-duration-picker__unit',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
