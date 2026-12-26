import React from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { Button } from '../../../../packages/components/src/Button';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'xlarge',
  show: () => <Button startEnhancer={<FavoriteIcon />}>Label</Button>,
  measures: [
    {
      name: 'Height',
      find: '.superui-button.superui-button--default',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Corners',
      find: '.superui-button.superui-button--default',
      property: 'border-radius',
      area: 'corner',
      side: 'top',
    },
    {
      name: 'Icon',
      find: '.superui-button.superui-button--default .superui-button__enhancer svg',
      property: 'inline-size',
      area: 'whole',
      side: 'bottom',
    },
    {
      name: 'Space next to an icon',
      find: '.superui-button.superui-button--default',
      property: 'gap',
      area: 'gap',
      side: 'top',
    },
    {
      name: 'Side padding',
      find: '.superui-button.superui-button--default',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
