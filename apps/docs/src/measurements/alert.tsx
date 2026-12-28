import React from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { nothing, type MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'xsmall',
  scale: 'medium',
  show: () => (
    <Alert
      variant="info"
      title="New prices in May"
      description="Your plan stays the same until then."
      onClose={nothing}
    />
  ),
  measures: [
    {
      name: 'Corners',
      find: '.superui-alert',
      property: 'border-radius',
      area: 'corner',
      side: 'top',
    },
    {
      name: 'Padding',
      find: '.superui-alert',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Space next to the icon',
      find: '.superui-alert',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-alert__status-icon',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
  ],
} satisfies MeasureDrawing;
