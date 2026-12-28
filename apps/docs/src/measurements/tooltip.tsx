import React from 'react';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  scale: 'xlarge',
  darkPart: '.superui-tooltip',
  show: () => (
    <div className="superui-tooltip superui-tooltip--visible superui-tooltip--top docs-anatomy__in-place">
      Share this file
    </div>
  ),
  measures: [
    { name: 'Corners', find: '.superui-tooltip', property: 'border-radius', area: 'corner', side: 'end' },
    { name: 'Above and below', find: '.superui-tooltip', property: 'padding-block-start', area: 'top', side: 'top' },
    { name: 'Side padding', find: '.superui-tooltip', property: 'padding-inline-end', area: 'end', side: 'bottom' },
  ],
} satisfies MeasureDrawing;
