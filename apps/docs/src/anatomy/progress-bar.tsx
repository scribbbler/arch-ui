import React from 'react';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => <ProgressBar label="Uploading files" value={65} showLabel />,
    parts: [
      { name: 'Track', need: 'required', use: 'The whole way.', find: '.superui-progressbar', side: 'top' },
      {
        name: 'Fill',
        need: 'required',
        use: 'Shows how much is done.',
        find: '.superui-progressbar__fill',
        side: 'start',
      },
      { name: 'Value', need: 'optional', use: 'The same in words.', find: '.superui-progressbar__label', side: 'end' },
    ],
  },
] satisfies AnatomyData;
