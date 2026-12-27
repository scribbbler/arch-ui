import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { Tag } from '../../../../packages/components/src/Tag';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'xlarge',
  show: () => (
    <Tag icon={<CheckIcon />} variant="success">
      Paid
    </Tag>
  ),
  measures: [
    { name: 'Height', find: '.superui-tag.superui-tag--small', property: 'block-size', area: 'height', side: 'start' },
    { name: 'Corners', find: '.superui-tag.superui-tag--small', property: 'border-radius', area: 'corner', side: 'top' },
    {
      name: 'Side padding',
      find: '.superui-tag.superui-tag--small',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
