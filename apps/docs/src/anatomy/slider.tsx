import React from 'react';
import { VolumeDownIcon } from '@superuikit/icons/VolumeDownIcon';
import { VolumeUpIcon } from '@superuikit/icons/VolumeUpIcon';
import { Slider } from '../../../../packages/components/src/Slider';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Slider
        aria-label="Volume"
        value={60}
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
      },
      { name: 'Value', need: 'optional', use: 'The number at the thumb.', find: '.superui-slider__value', side: 'top' },
      {
        name: 'Start content',
        need: 'optional',
        use: 'An icon or word for the low end.',
        find: '.superui-slider__end--start',
        side: 'start',
      },
      {
        name: 'End content',
        need: 'optional',
        use: 'An icon or word for the high end.',
        find: '.superui-slider__end--end',
        side: 'end',
      },
      { name: 'Marks', need: 'optional', use: 'Values worth naming.', find: '.superui-slider__marks', side: 'bottom' },
    ],
  },
] satisfies AnatomyData;
