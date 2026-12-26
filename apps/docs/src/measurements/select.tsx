import React from 'react';
import { Select } from '../../../../packages/components/src/Select';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'small',
  scale: 'medium',
  show: () => (
    <Select defaultValue="editor" aria-label="Role">
      <option value="editor">Editor</option>
    </Select>
  ),
  measures: [
    {
      name: 'Height',
      find: '.superui-select.superui-select--md',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Corners',
      find: '.superui-select.superui-select--md',
      property: 'border-radius',
      area: 'corner',
      side: 'top',
    },
    {
      name: 'Side padding',
      find: '.superui-select.superui-select--md',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    { name: 'Arrow', find: '.superui-select__chevron', property: 'inline-size', area: 'whole', side: 'bottom' },
  ],
} satisfies MeasureDrawing;
