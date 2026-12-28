import React from 'react';
import { ProgressBar, type ProgressBarSize } from '../../../../packages/components/src/ProgressBar';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => <ProgressBar size={value as ProgressBarSize} label={name} value={65} />,
  show: (size) => <ProgressBar size={size as ProgressBarSize} label="Uploading files" value={65} />,
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-progressbar.superui-progressbar--{size}',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
  ],
} satisfies SizeDrawing;
