import React from 'react';
import { PinCode, type PinCodeSize } from '../../../../packages/components/src/PinCode';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <PinCode size={value as PinCodeSize} aria-label={name} length={4} value="24" onChange={nothing} />
  ),
  show: (size) => <PinCode size={size as PinCodeSize} aria-label="Code" length={2} value="2" onChange={nothing} />,
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-pincode.superui-pincode--{size} .superui-pincode__input',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Width',
      find: '.superui-pincode.superui-pincode--{size} .superui-pincode__input:last-child',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Space between',
      find: '.superui-pincode.superui-pincode--{size} .superui-pincode__digits',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-pincode.superui-pincode--{size} .superui-pincode__input',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-pincode.superui-pincode--{size} .superui-pincode__input',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-pincode.superui-pincode--{size} .superui-pincode__input:last-child',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
