import React from 'react';
import { Spinner } from '../../../../packages/components/src/Spinner';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'large',
    show: () => <Spinner size="large" aria-label="Loading" />,
    parts: [
      {
        name: 'Ring',
        need: 'required',
        use: 'Its stronger part turns while people wait.',
        find: '.superui-spinner',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
