import React from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'large',
  show: () => <Avatar name="Ada Reed" />,
  measures: [
    {
      name: 'Height',
      find: '.superui-avatar.superui-avatar--medium',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Width',
      find: '.superui-avatar.superui-avatar--medium',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
