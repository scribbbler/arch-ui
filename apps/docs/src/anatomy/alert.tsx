import React from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Alert
        variant="danger"
        title="Payment failed"
        description="Use another card, or try again."
        actionText="Change card"
        onAction={nothing}
        onClose={nothing}
      />
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Its color fits the message.', find: '.superui-alert', side: 'top' },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows the kind of message without color.',
        find: '.superui-alert__icon',
        side: 'start',
      },
      { name: 'Title', need: 'recommended', use: 'Says what happened.', find: '.superui-alert__title', side: 'top' },
      {
        name: 'Description',
        need: 'optional',
        use: 'Says what to do next.',
        find: '.superui-alert__description',
        side: 'bottom',
        narrowSide: 'end',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'Solves the problem right here.',
        find: '.superui-alert__action',
        side: 'bottom',
      },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Puts the message away.',
        find: '.superui-alert__close',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
