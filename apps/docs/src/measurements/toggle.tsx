import React from 'react';
import { Toggle, type ToggleSize } from '../../../../packages/components/src/Toggle';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
  ],
  sample: ({ name, value }) => (
    <Toggle size={value as ToggleSize} checked onChange={nothing}>
      {name}
    </Toggle>
  ),
  show: (size) => (
    <Toggle size={size as ToggleSize} checked={false} onChange={nothing}>
      Label
    </Toggle>
  ),
  scale: 'xlarge',
  measures: [
    {
      name: 'Track height',
      find: '.superui-toggle.superui-toggle--{size} .superui-toggle__track',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Track width',
      find: '.superui-toggle.superui-toggle--{size} .superui-toggle__track',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Thumb',
      find: '.superui-toggle.superui-toggle--{size} .superui-toggle__thumb',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Space to the label',
      find: '.superui-toggle.superui-toggle--{size} .superui-toggle__label',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-toggle.superui-toggle--{size} .superui-toggle__label',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-toggle.superui-toggle--{size} .superui-toggle__label',
      property: 'line-height',
      under: 'Text size',
    },
  ],
} satisfies SizeDrawing;
