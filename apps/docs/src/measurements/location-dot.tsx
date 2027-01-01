import React from 'react';
import { LocationDot, type LocationDotSize } from '../../../../packages/components/src/LocationDot';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium', isPlain: true },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  sample: ({ value }) => <LocationDot size={value as LocationDotSize} />,
  show: (size) => <LocationDot heading={0} size={size as LocationDotSize} />,
  scale: 'xlarge',
  measures: [
    {
      name: 'Height and width',
      find: '.superui-location-dot.superui-location-dot--{size}',
      property: 'block-size',
      area: 'whole',
      side: 'start',
    },
  ],
} satisfies SizeDrawing;
