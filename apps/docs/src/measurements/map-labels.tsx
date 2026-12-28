import React from 'react';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { MapLabel, type MapLabelSize } from '../../../../packages/components/src/MapLabel';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium', isPlain: true },
    { name: 'Large', value: 'large' },
  ],
  sample: ({ name, value }) => <MapLabel size={value as MapLabelSize} text={name} />,
  show: (size) => (
    <MapLabel size={size as MapLabelSize} text="12 min" detail="Fastest way" icon={<DirectionsWalkIcon />} />
  ),
  scale: 'xlarge',
  measures: [
    {
      name: 'Top padding',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__bubble',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__bubble',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__bubble',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__icon svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Space next to an icon',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__bubble',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__text',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__text',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Detail size',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__detail',
      property: 'font-size',
      area: 'text',
      side: 'end',
    },
    {
      name: 'Corners',
      find: '.superui-map-label.superui-map-label--{size} .superui-map-label__bubble',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
