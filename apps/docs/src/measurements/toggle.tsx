import React from 'react';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing, type MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'large',
  show: () => (
    <Toggle checked onChange={nothing}>
      Email updates
    </Toggle>
  ),
  measures: [
    {
      name: 'Height',
      find: '.superui-toggle.superui-toggle--medium .superui-toggle__track',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Width',
      find: '.superui-toggle.superui-toggle--medium .superui-toggle__track',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
