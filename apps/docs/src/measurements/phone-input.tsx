import React from 'react';
import { PhoneInput, type PhoneInputSize } from '../../../../packages/components/src/PhoneInput';
import type { SizeDrawing } from '../components/Anatomy/types';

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
    <PhoneInput size={value as PhoneInputSize} aria-label={name} defaultCountry="PT" defaultValue="912345678" />
  ),
  show: (size) => (
    <PhoneInput size={size as PhoneInputSize} aria-label="Phone" defaultCountry="US" defaultValue="555" />
  ),
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-phone-input.superui-phone-input--{size} .superui-phone-input__country-btn',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-phone-input.superui-phone-input--{size} .superui-phone-input__input',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-phone-input.superui-phone-input--{size} .superui-phone-input__input',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-phone-input.superui-phone-input--{size} .superui-phone-input__input',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-phone-input.superui-phone-input--{size} .superui-phone-input__input',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-phone-input.superui-phone-input--{size} .superui-phone-input__input',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
