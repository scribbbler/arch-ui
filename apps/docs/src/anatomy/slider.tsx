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
      <div className="docs-anatomy__spot docs-anatomy__slider">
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
        {/* The browser draws these two inside the range input, where a selector can't reach them. */}
        <span className="docs-anatomy__slider-fill" />
        <span className="docs-anatomy__slider-handle" />
      </div>
    ),
    parts: [
      {
        name: 'Track',
        need: 'required',
        use: 'Goes from the lowest to the highest value.',
        find: '.superui-slider',
        side: 'top',
        isJoined: true,
      },
      {
        name: 'Fill',
        need: 'required',
        use: 'Shows how much is chosen.',
        find: '.docs-anatomy__slider-fill',
        side: 'bottom',
        isJoined: true,
      },
      {
        name: 'Handle',
        need: 'required',
        use: 'People drag it, or move it with the arrow keys.',
        find: '.docs-anatomy__slider-handle',
        side: 'bottom',
      },
      {
        name: 'Value',
        need: 'optional',
        use: 'The number above the handle.',
        find: '.superui-slider__value',
        side: 'top',
      },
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
