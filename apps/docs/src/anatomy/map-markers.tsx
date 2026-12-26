import React from 'react';
import { ApartmentIcon } from '@superuikit/icons/ApartmentIcon';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { PlaceMarker } from '../../../../packages/components/src/PlaceMarker';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'Marker',
    scale: 'medium',
    show: () => <MapMarker label="Office" icon={<ApartmentIcon />} badge={2} badgeLabel="2 messages" />,
    parts: [
      {
        name: 'Badge',
        need: 'optional',
        use: 'A count or a short word.',
        find: '.superui-map-marker__badge',
        side: 'end',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'A small picture of the place.',
        find: '.superui-map-marker__icon',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'optional',
        use: 'Names the place.',
        find: '.superui-map-marker__label',
        side: 'bottom',
        narrowSide: 'end',
      },
      {
        name: 'Stem',
        need: 'optional',
        use: 'Its end is the exact place.',
        find: '.superui-map-marker__stem',
        side: 'bottom',
        isJoined: true,
      },
    ],
  },
  {
    caption: 'Place marker',
    scale: 'medium',
    show: () => <PlaceMarker name="Café" icon={<LocalCafeIcon />} size="medium" showName namePlacement="bottom" />,
    parts: [
      {
        name: 'Shape',
        need: 'required',
        use: 'Shows the kind of place.',
        find: '.superui-place-marker__shape',
        side: 'start',
      },
      {
        name: 'Name',
        need: 'optional',
        use: 'Names the place.',
        find: '.superui-place-marker .superui-map-text',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
