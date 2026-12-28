import React from 'react';
import { Select, type SelectSize } from '../../../../packages/components/src/Select';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  sample: ({ name, value }) => (
    <Select size={value as SelectSize} aria-label={name}>
      <option>Choice</option>
    </Select>
  ),
  show: (size) => (
    <Select size={size as SelectSize} aria-label="Label">
      <option>Choice</option>
    </Select>
  ),
  width: 'xxsmall',
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-select.superui-select--{size}',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-select.superui-select--{size}',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-select__chevron',
      property: 'inset-inline-end',
      area: 'after',
      side: 'bottom',
    },
    {
      name: 'Space next to the arrow',
      find: '.superui-select.superui-select--{size}',
      property: 'padding-inline-end',
      token: 'spacing-field-icon-gap',
      area: 'rest',
      side: 'bottom',
    },
    {
      name: 'Arrow',
      find: '.superui-select__chevron',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-select.superui-select--{size}',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-select.superui-select--{size}',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-select.superui-select--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
