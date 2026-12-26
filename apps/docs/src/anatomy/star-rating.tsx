import React from 'react';
import { Rating } from '../../../../packages/components/src/Rating';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'To rate',
    scale: 'medium',
    show: () => <Rating aria-label="Rate your order" value={4} onChange={nothing} />,
    parts: [
      {
        name: 'Filled star',
        need: 'required',
        use: 'Counts toward the rating.',
        find: '.superui-rating__star',
        side: 'top',
      },
      {
        name: 'Empty star',
        need: 'required',
        use: 'Is not part of the rating yet.',
        find: '.superui-rating__star:last-of-type',
        side: 'bottom',
      },
    ],
  },
  {
    caption: 'To show',
    scale: 'medium',
    show: () => <Rating aria-label="Average rating" value={4.5} readOnly isCompact reviewCount={128} />,
    parts: [
      {
        name: 'Star',
        need: 'required',
        use: 'Says that this is a rating.',
        find: '.superui-rating__star',
        side: 'start',
      },
      { name: 'Score', need: 'required', use: 'The average.', find: '.superui-rating__score', side: 'top' },
      {
        name: 'Reviews',
        need: 'optional',
        use: 'How many people rated it.',
        find: '.superui-rating__reviews',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
