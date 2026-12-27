import React from 'react';
import { VolumeDownIcon } from '@superuikit/icons/VolumeDownIcon';
import { VolumeUpIcon } from '@superuikit/icons/VolumeUpIcon';
import { Slider } from '../../../../packages/components/src/Slider';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <Slider
        aria-label="Volume"
        value={80}
        onChange={nothing}
        showValue="always"
        startContent={<VolumeDownIcon />}
        endContent={<VolumeUpIcon />}
        marks={[
          { value: 0, label: '0' },
          { value: 50, label: '50' },
          { value: 100, label: '100' },
        ]}
      />
    ),
    parts: [
      {
        name: 'Track',
        need: 'required',
        use: 'The line from the lowest to the highest value.',
        find: '.superui-slider',
        side: 'top',
        isJoined: true,
      },
      { name: 'Value', need: 'optional', use: 'The number at the thumb.', find: '.superui-slider__value', side: 'top' },
      {
        name: 'Start content',
        need: 'optional',
        use: 'An icon or word for the low end.',
        side: 'start',
        find: '.superui-slider__end--start svg',
      },
      {
        name: 'End content',
        need: 'optional',
        use: 'An icon or word for the high end.',
        side: 'end',
        find: '.superui-slider__end--end svg',
      },
      {
        name: 'Marks',
        need: 'optional',
        use: 'Values worth naming.',
        find: '.superui-slider__tick, .superui-slider__mark-label',
        isEvery: true,
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
