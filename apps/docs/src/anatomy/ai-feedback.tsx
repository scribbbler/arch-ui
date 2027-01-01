import React from 'react';
import { AiFeedback } from '../../../../packages/components/src/AiFeedback';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    show: () => <AiFeedback />,
    parts: [
      {
        name: 'Question',
        need: 'required',
        use: 'Asks if the answer helped.',
        find: '.superui-ai-feedback__question',
        side: 'start',
      },
      {
        name: 'Yes button',
        need: 'required',
        use: 'Says that it helped.',
        find: '.superui-ai-feedback__thumb',
        side: 'top',
      },
      {
        name: 'No button',
        need: 'required',
        use: 'Says that it didn’t.',
        find: '.superui-ai-feedback__thumb:last-of-type',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
