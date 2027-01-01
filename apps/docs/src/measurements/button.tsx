import React from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { Button, type ButtonSize } from '../../../../packages/components/src/Button';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XXSmall', value: 'xxsmall' },
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
    { name: 'XLarge', value: 'xlarge' },
  ],
  sample: ({ name, value }) => <Button size={value as ButtonSize}>{name}</Button>,
  show: (size) => (
    <Button className="docs-anatomy__edged" size={size as ButtonSize} kind="secondary" startEnhancer={<FavoriteIcon />}>
      Label
    </Button>
  ),
  scale: 'xlarge',
  measures: [
    {
      name: 'Height',
      find: '.superui-button.superui-button--{size}',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-button.superui-button--{size}',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-button.superui-button--{size}',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Space next to an icon',
      find: '.superui-button.superui-button--{size}',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-button.superui-button--{size} .superui-button__enhancer svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-button.superui-button--{size} .superui-button__label',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-button.superui-button--{size} .superui-button__label',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-button.superui-button--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
