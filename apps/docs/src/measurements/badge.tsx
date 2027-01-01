import React from 'react';
import { Badge, type BadgeSize } from '../../../../packages/components/src/Badge';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
  ],
  sample: ({ name, value }) => <Badge size={value as BadgeSize}>{name}</Badge>,
  show: (size) => (
    <Badge className="docs-anatomy__edged" size={size as BadgeSize}>
      Label
    </Badge>
  ),
  scale: 'xlarge',
  measures: [
    {
      name: 'Height',
      find: '.superui-badge.superui-badge--{size}.superui-badge--pill',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-badge.superui-badge--{size}.superui-badge--pill',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-badge.superui-badge--{size}.superui-badge--pill',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-badge.superui-badge--{size}.superui-badge--pill',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
  ],
} satisfies SizeDrawing;
