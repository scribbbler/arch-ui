import React from 'react';
import { Timepicker, type TimepickerSize } from '../../../../packages/components/src/Timepicker';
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
    <Timepicker size={value as TimepickerSize} aria-label={name} allowTyping value="09:30 AM" onChange={nothing} />
  ),
  show: (size) => (
    <Timepicker size={size as TimepickerSize} aria-label="Start time" allowTyping value="09:30 AM" onChange={nothing} />
  ),
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-timepicker.superui-timepicker--{size} .superui-timepicker__input',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-timepicker.superui-timepicker--{size} .superui-timepicker__input',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-timepicker.superui-timepicker--{size} .superui-timepicker__input',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-timepicker.superui-timepicker--{size} .superui-timepicker__input',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-timepicker.superui-timepicker--{size} .superui-timepicker__input',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
