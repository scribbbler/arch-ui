import React from 'react';
import { Radio } from '../../../../packages/components/src/Radio';
import { nothing, type MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'xlarge',
  show: () => (
    <Radio value="a" checked name="measured" onChange={nothing}>
      Standard
    </Radio>
  ),
  measures: [
    { name: 'Circle', find: '.superui-radio__circle', property: 'block-size', area: 'height', side: 'start' },
    { name: 'Space to the label', find: '.superui-radio', property: 'gap', area: 'gap', side: 'bottom' },
  ],
} satisfies MeasureDrawing;
