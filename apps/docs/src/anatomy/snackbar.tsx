import React from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { Snackbar } from '../../../../packages/components/src/Snackbar';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    darkPart: '.superui-snackbar',
    show: () => (
      <Snackbar message="File deleted" icon={<DeleteIcon />} actionLabel="Undo" onAction={nothing} onClose={nothing} />
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Shows for a few seconds.', find: '.superui-snackbar' },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows the kind of message.',
        side: 'start',
        narrowSide: 'bottom',
        find: '.superui-snackbar__icon svg',
      },
      {
        name: 'Message',
        need: 'required',
        use: 'Says what just happened.',
        find: '.superui-snackbar__message',
        side: 'bottom',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'One quick step, such as Undo.',
        find: '.superui-snackbar__action',
        side: 'end',
        narrowSide: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
