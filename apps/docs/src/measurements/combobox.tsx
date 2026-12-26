import React from 'react';
import { Combobox } from '../../../../packages/components/src/Combobox';
import { nothing, type MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'small',
  scale: 'medium',
  show: () => (
    <Combobox aria-label="Assign to" value="ada" onChange={nothing} options={[{ id: 'ada', label: 'Ada Reed' }]} />
  ),
  measures: [
    {
      name: 'Lowest height',
      find: '.superui-combobox.superui-combobox--default .superui-combobox__control',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-combobox.superui-combobox--default .superui-combobox__control',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
