import React from 'react';
import { Spinner, type SpinnerSize } from '../../../../packages/components/src/Spinner';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  sample: ({ name, value }) => <Spinner size={value as SpinnerSize} aria-label={name} />,
  show: (size) => <Spinner size={size as SpinnerSize} aria-label="Loading" />,
  scale: 'xlarge',
  measures: [
    {
      name: 'Height',
      find: '.superui-spinner.superui-spinner--{size}',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Width',
      find: '.superui-spinner.superui-spinner--{size}',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
  ],
} satisfies SizeDrawing;
