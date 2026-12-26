import React from 'react';
import { PageControl } from '../../../../packages/components/src/PageControl';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'large',
    show: () => <PageControl numPages={5} currentPage={1} onChange={nothing} />,
    parts: [
      {
        name: 'Current dot',
        need: 'required',
        use: 'Shows which page people see.',
        find: '.superui-page-control__dot--active',
        side: 'top',
      },
      {
        name: 'Dot',
        need: 'required',
        use: 'Goes to another page.',
        find: '.superui-page-control__dot:last-of-type',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
