import React from 'react';
import { SearchField } from '../../../../packages/components/src/SearchField';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => <SearchField aria-label="Search files" defaultValue="report" isLandmark={false} onSearch={nothing} />,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'The box people type in.',
        find: '.superui-input',
      },
      {
        name: 'Search icon',
        need: 'required',
        use: 'Says that this field searches.',
        find: '.superui-input__element--left',
        side: 'start',
      },
      {
        name: 'Clear button',
        need: 'optional',
        use: 'Empties the field. It shows once there is text.',
        find: '.superui-input__clear',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
