import React from 'react';
import { Combobox } from '../../../../packages/components/src/Combobox';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Combobox
        aria-label="Assign to"
        value="ada"
        onChange={nothing}
        clearable
        options={[
          { id: 'ada', label: 'Ada Reed' },
          { id: 'omar', label: 'Omar Haddad' },
        ]}
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'The box people type in.',
        find: '.superui-combobox__control',
        side: 'top',
      },
      {
        name: 'Input',
        need: 'required',
        use: 'Filters the list while people type.',
        find: '.superui-combobox__input',
        side: 'start',
      },
      {
        name: 'Clear button',
        need: 'optional',
        use: 'Empties the field.',
        find: '.superui-combobox__clear-btn',
        side: 'bottom',
      },
      {
        name: 'Arrow',
        need: 'required',
        use: 'Opens the list of options.',
        find: '.superui-combobox__chevron',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
