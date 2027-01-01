import React from 'react';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Input, type InputSize } from '../../../../packages/components/src/Input';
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
  sample: ({ name, value }) => <Input size={value as InputSize} aria-label={name} defaultValue="Text" />,
  show: (size) => (
    <Input size={size as InputSize} aria-label="Search" rightElement={<SearchIcon />} defaultValue="Text" />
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
      find: '.superui-input.superui-input--{size}',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-input__element--right',
      property: 'inset-inline-end',
      area: 'after',
      side: 'bottom',
    },
    {
      name: 'Space next to the icon',
      find: '.superui-input-wrapper--has-right .superui-input.superui-input--{size}',
      property: 'padding-inline-end',
      token: 'spacing-field-icon-gap',
      area: 'rest',
      side: 'bottom',
    },
    { name: 'Icon', find: '.superui-input__element svg', property: 'inline-size', area: 'whole', side: 'top' },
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
