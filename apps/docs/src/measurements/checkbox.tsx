import React from 'react';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { nothing, type MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'xlarge',
  show: () => (
    <Checkbox checked onChange={nothing}>
      Email me
    </Checkbox>
  ),
  measures: [
    { name: 'Box', find: '.superui-checkbox__box', property: 'block-size', area: 'height', side: 'start' },
    { name: 'Corners', find: '.superui-checkbox__box', property: 'border-radius', area: 'corner', side: 'top' },
    { name: 'Space to the label', find: '.superui-checkbox', property: 'gap', area: 'gap', side: 'bottom' },
  ],
} satisfies MeasureDrawing;
