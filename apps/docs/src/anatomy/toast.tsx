import React from 'react';
import { Toast } from '../../../../packages/components/src/Toast';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Toast
        variant="success"
        title="Invoice sent"
        description="Omar Haddad gets it in a minute."
        closeable
        onClose={nothing}
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Shows on top of the page for a while.',
        find: '.superui-toast',
        side: 'top',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows the kind of message without color.',
        find: '.superui-toast__icon',
        side: 'start',
      },
      { name: 'Title', need: 'required', use: 'Says what happened.', find: '.superui-toast__title', side: 'top' },
      {
        name: 'Description',
        need: 'optional',
        use: 'One more sentence.',
        find: '.superui-toast__description',
        side: 'bottom',
      },
      {
        name: 'Close button',
        need: 'recommended',
        use: 'Puts the message away.',
        find: '.superui-toast__close',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
