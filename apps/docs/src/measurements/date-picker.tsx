import React from 'react';
import { Datepicker, type DatepickerSize } from '../../../../packages/components/src/Datepicker';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <Datepicker
      size={value as DatepickerSize}
      aria-label={name}
      allowTyping
      value={new Date(2026, 2, 12)}
      onChange={nothing}
    />
  ),
  show: (size) => (
    <Datepicker
      size={size as DatepickerSize}
      aria-label="Due date"
      allowTyping
      value={new Date(2026, 2, 12)}
      onChange={nothing}
    />
  ),
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-datepicker.superui-datepicker--{size} .superui-datepicker__input',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-datepicker.superui-datepicker--{size} .superui-datepicker__input',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-datepicker.superui-datepicker--{size} .superui-datepicker__input',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-datepicker.superui-datepicker--{size} .superui-datepicker__input',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-datepicker.superui-datepicker--{size} .superui-datepicker__input',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
