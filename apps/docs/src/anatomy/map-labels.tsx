import React from 'react';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { MapLabel } from '../../../../packages/components/src/MapLabel';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    show: () => <MapLabel text="12 min" detail="Fastest way" icon={<DirectionsWalkIcon />} placement="top" />,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Keeps the words readable on any map.',
        find: '.superui-map-label__bubble',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'A small picture of what it is about.',
        find: '.superui-map-label__icon',
        side: 'start',
      },
      {
        name: 'Text',
        need: 'required',
        use: 'Three words or so.',
        find: '.superui-map-label__text',
        side: 'top',
        outline: 'words',
      },
      { name: 'Detail', need: 'optional', use: 'A few more words.', find: '.superui-map-label__detail', side: 'end' },
      {
        name: 'Pointer',
        need: 'optional',
        use: 'Points at a place.',
        find: '.superui-map-label__pointer',
        side: 'bottom',
        isJoined: true,
      },
    ],
  },
] satisfies AnatomyData;
