import React from 'react';
import { SlideButton } from '../../../../packages/components/src/SlideButton';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    darkPart: '.superui-slide-button',
    show: () => <SlideButton onConfirm={nothing}>Slide to pay</SlideButton>,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'The track that the handle slides along.',
        find: '.superui-slide-button',
      },
      {
        name: 'Handle',
        need: 'required',
        use: 'People drag it to the end to confirm.',
        find: '.superui-slide-button__handle',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Says what happens at the end.',
        find: '.superui-slide-button__label',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
