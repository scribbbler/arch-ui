import React from 'react';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { MapMarker, type MapMarkerSize } from '../../../../packages/components/src/MapMarker';
import type { SizeDrawing } from '../components/Anatomy/types';

/** These are only dots, without a label or an icon. The page has a table for them. */
export const otherSizes = ['xxsmall', 'xsmall'];

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  sample: ({ name, value }) => <MapMarker size={value as MapMarkerSize} label={name} />,
  show: (size) => <MapMarker size={size as MapMarkerSize} label="Café" icon={<LocalCafeIcon />} />,
  scale: 'xlarge',
  measures: [
    {
      name: 'Height',
      find: '.superui-map-marker--{size} .superui-map-marker__head',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-map-marker--{size} .superui-map-marker__head',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-map-marker--{size} .superui-map-marker__head',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-map-marker--{size} .superui-map-marker__icon svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-map-marker--{size} .superui-map-marker__label',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Corners',
      find: '.superui-map-marker--{size} .superui-map-marker__head.superui-map-marker__head--rounded',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
