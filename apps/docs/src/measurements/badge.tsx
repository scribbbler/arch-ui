import React from 'react';
import { Badge } from '../../../../packages/components/src/Badge';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'xlarge',
  show: () => <Badge variant="success">Active</Badge>,
  measures: [
    {
      name: 'Height',
      find: '.superui-badge.superui-badge--medium.superui-badge--pill',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-badge.superui-badge--medium.superui-badge--pill',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
