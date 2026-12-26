import React from 'react';
import { MessageCard } from '../../../../packages/components/src/MessageCard';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: (picture) => (
      <MessageCard
        image={picture}
        imageAlt=""
        imagePlacement="top"
        heading="Your order arrived"
        paragraph="Tell us how it went."
        buttonLabel="Write a review"
        onClick={nothing}
        onClose={nothing}
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Holds one message.',
        find: '.superui-message-card',
        side: 'start',
        isGroup: true,
      },
      { name: 'Picture', need: 'optional', use: 'Sets the scene.', find: '.superui-message-card__image', side: 'end' },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Puts the card away.',
        find: '.superui-message-card__close',
        side: 'top',
      },
      {
        name: 'Title',
        need: 'recommended',
        use: 'Says it in a few words.',
        find: '.superui-message-card__heading',
        side: 'end',
      },
      {
        name: 'Body',
        need: 'optional',
        use: 'One or two sentences.',
        find: '.superui-message-card__paragraph',
        side: 'end',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'The next step.',
        find: 'button:not(.superui-message-card__close)',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
