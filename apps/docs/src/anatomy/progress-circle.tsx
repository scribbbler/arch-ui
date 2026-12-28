import React from 'react';
import { ProgressCircle, ProgressPill } from '../../../../packages/components/src/ProgressCircle';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'Circle',
    scale: 'large',
    show: () => <ProgressCircle label="Uploading files" size="large" value={40} showValue />,
    parts: [
      {
        name: 'Track',
        need: 'required',
        use: 'The whole way.',
        find: '.superui-progress-circle__circle',
        side: 'top',
      },
      {
        name: 'Fill',
        need: 'required',
        use: 'Shows how much is done.',
        find: '.superui-progress-circle__fill',
        side: 'end',
        isJoined: true,
      },
      {
        name: 'Value',
        need: 'optional',
        use: 'How much is done, as a number.',
        find: '.superui-progress-circle__inside',
        side: 'bottom',
        outline: 'words',
      },
    ],
  },
  {
    caption: 'Pill',
    scale: 'large',
    show: () => <ProgressPill label="Upload" value={5} showLabel showValue />,
    parts: [
      {
        name: 'Label',
        need: 'optional',
        use: 'Says what is going on.',
        find: '.superui-progress-pill__label',
        side: 'top',
      },
      {
        name: 'Value',
        need: 'optional',
        use: 'How much is done, as a number.',
        find: '.superui-progress-pill__value',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
