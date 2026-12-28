import React from 'react';
import { Rating, type RatingSize } from '../../../../packages/components/src/Rating';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => <Rating size={value as RatingSize} aria-label={name} value={4} readOnly />,
  show: (size) => <Rating size={size as RatingSize} aria-label="Average rating" value={4} readOnly />,
  scale: 'large',
  measures: [
    {
      name: 'Star',
      find: '.superui-rating.superui-rating--{size} .superui-rating__star',
      property: 'font-size',
      area: 'height',
      side: 'start',
    },
  ],
} satisfies SizeDrawing;
