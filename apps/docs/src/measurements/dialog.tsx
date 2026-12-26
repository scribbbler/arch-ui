import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'medium',
  show: () => (
    <div className="superui-dialog docs-anatomy__in-place">
      <div className="superui-dialog__title">Delete this file?</div>
      <div className="superui-dialog__body">You can’t undo this.</div>
      <div className="superui-dialog__footer">
        <Button kind="tertiary" className="superui-dialog__cancel">
          Cancel
        </Button>
        <Button className="superui-dialog__confirm">Delete</Button>
      </div>
    </div>
  ),
  measures: [
    { name: 'Corners', find: '.superui-dialog', property: 'border-radius', area: 'corner', side: 'top' },
    { name: 'Padding', find: '.superui-dialog', property: 'padding-inline-start', area: 'start', side: 'start' },
    { name: 'Between parts', find: '.superui-dialog', property: 'gap', area: 'gap', side: 'end' },
    {
      name: 'Between buttons',
      find: '.superui-dialog__footer',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
      narrowSide: 'end',
    },
  ],
} satisfies MeasureDrawing;
