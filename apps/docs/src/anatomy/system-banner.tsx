import React from 'react';
import { SystemBanner } from '../../../../packages/components/src/SystemBanner';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => (
      <SystemBanner variant="warning" icon actionLabel="Retry" onAction={nothing} onClose={nothing}>
        You’re offline.
      </SystemBanner>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Goes across the whole page.',
        find: '.superui-system-banner',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows the kind of message without color.',
        side: 'start',
        find: '.superui-system-banner__status-icon',
      },
      {
        name: 'Message',
        need: 'required',
        use: 'Says what is going on.',
        find: '.superui-system-banner__content',
        side: 'bottom',
        outline: 'words',
        narrowSide: 'top',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'Something people can do about it.',
        find: '.superui-system-banner__action',
        side: 'bottom',
      },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Puts the banner away.',
        find: '.superui-system-banner__close',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
