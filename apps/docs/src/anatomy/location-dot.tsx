import React from 'react';
import { LocationDot } from '../../../../packages/components/src/LocationDot';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'large',
    show: () => <LocationDot heading={0} accuracyRadius={28} />,
    parts: [
      {
        name: 'Dot',
        need: 'required',
        use: 'The place where someone is.',
        find: '.superui-location-dot__edge',
        side: 'bottom',
      },
      {
        name: 'Direction',
        need: 'optional',
        use: 'Points the way they face.',
        find: '.superui-location-dot__turning',
        side: 'end',
      },
      {
        name: 'Accuracy circle',
        need: 'optional',
        use: 'Shows how sure the place is.',
        find: '.superui-location-dot__accuracy',
        side: 'top',
      },
    ],
  },
] satisfies AnatomyData;
