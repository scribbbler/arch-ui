import React from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { Snackbar } from '../../../../packages/components/src/Snackbar';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Snackbar message="File deleted" icon={<DeleteIcon />} actionLabel="Undo" onAction={nothing} onClose={nothing} />
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Shows for a few seconds.', find: '.superui-snackbar', side: 'top' },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows the kind of message.',
        find: '.superui-snackbar__icon',
        side: 'start',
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
      },
    ],
  },
] satisfies AnatomyData;
