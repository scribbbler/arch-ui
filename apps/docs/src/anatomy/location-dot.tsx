import React from 'react';
import { LocationDot } from '../../../../packages/components/src/LocationDot';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'xlarge',
    show: () => <LocationDot heading={0} accuracyRadius={28} />,
    parts: [
      {
        name: 'Dot',
        need: 'required',
        use: 'The place where someone is.',
        side: 'bottom',
        find: '.superui-location-dot__fill circle',
      },
      {
        name: 'Direction',
        need: 'optional',
        use: 'Points the way they face.',
        side: 'end',
        find: '.superui-location-dot__fill .superui-location-dot__turning',
        isJoined: true,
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
