import React from 'react';
import { ProgressCircle, type ProgressSize } from '../../../../packages/components/src/ProgressCircle';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  sample: ({ name, value }) => <ProgressCircle size={value as ProgressSize} label={name} value={40} showValue />,
  show: (size) => <ProgressCircle size={size as ProgressSize} label="Uploading files" value={40} showValue />,
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-progress-circle.superui-progress-circle--{size} .superui-progress-circle__circle',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Width',
      find: '.superui-progress-circle.superui-progress-circle--{size} .superui-progress-circle__circle',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
  ],
} satisfies SizeDrawing;
