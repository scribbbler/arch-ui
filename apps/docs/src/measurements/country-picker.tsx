import React from 'react';
import { CountryPicker } from '../../../../packages/components/src/CountryPicker';
import type { ComboboxSize } from '../../../../packages/components/src/Combobox';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  from: 'Combobox',
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <CountryPicker size={value as ComboboxSize} aria-label={name} value="PT" onChange={nothing} />
  ),
  show: (size) => <CountryPicker size={size as ComboboxSize} aria-label="Country" value="PT" onChange={nothing} />,
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Lowest height',
      find: '.superui-combobox.superui-combobox--{size} .superui-combobox__control',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-combobox.superui-combobox--{size} .superui-combobox__control',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-combobox.superui-combobox--{size} .superui-combobox__control',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Arrow',
      find: '.superui-combobox.superui-combobox--{size} .superui-combobox__icons .superui-combobox__chevron svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-combobox.superui-combobox--{size} .superui-combobox__input',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-combobox.superui-combobox--{size} .superui-combobox__input',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-combobox.superui-combobox--{size} .superui-combobox__control',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
