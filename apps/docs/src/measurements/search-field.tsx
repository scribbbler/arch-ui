import React from 'react';
import type { InputSize } from '../../../../packages/components/src/Input';
import { SearchField } from '../../../../packages/components/src/SearchField';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  from: 'Input, Button',
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <SearchField
      size={value as InputSize}
      aria-label={name}
      defaultValue="report"
      isLandmark={false}
      onSearch={nothing}
    />
  ),
  show: (size) => (
    <SearchField
      size={size as InputSize}
      aria-label="Search files"
      defaultValue="report"
      isLandmark={false}
      onSearch={nothing}
    />
  ),
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-input.superui-input--{size}',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-input__element--left',
      property: 'inset-inline-start',
      area: 'before',
      side: 'bottom',
    },
    { name: 'Icon', find: '.superui-input__element svg', property: 'inline-size', area: 'whole', side: 'top' },
    {
      name: 'Clear icon',
      find: '.superui-input-wrapper .superui-input__buttons .superui-button svg',
      property: 'inline-size',
      area: 'whole',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-input.superui-input--{size}',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    { name: 'Line height', find: '.superui-input.superui-input--{size}', property: 'line-height', under: 'Text size' },
    {
      name: 'Corners',
      find: '.superui-input.superui-input--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
