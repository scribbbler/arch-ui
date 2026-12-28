import React from 'react';
import { DurationPicker, type DurationPickerSize } from '../../../../packages/components/src/DurationPicker';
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
    <DurationPicker size={value as DurationPickerSize} aria-label={name} value={90} onChange={nothing} />
  ),
  show: (size) => (
    <DurationPicker size={size as DurationPickerSize} aria-label="Meeting length" value={90} onChange={nothing} />
  ),
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Lowest height',
      find: '.superui-duration-picker.superui-duration-picker--{size} .superui-duration-picker__box',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-duration-picker.superui-duration-picker--{size} .superui-duration-picker__box',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-duration-picker.superui-duration-picker--{size} .superui-duration-picker__box',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Space between',
      find: '.superui-duration-picker.superui-duration-picker--{size} .superui-duration-picker__box',
      property: 'column-gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-duration-picker.superui-duration-picker--{size} .superui-duration-picker__box',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-duration-picker.superui-duration-picker--{size} .superui-duration-picker__box',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-duration-picker.superui-duration-picker--{size} .superui-duration-picker__box',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
