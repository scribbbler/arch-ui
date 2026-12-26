import React from 'react';
import { Toast } from '../../../../packages/components/src/Toast';
import { nothing, type MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'medium',
  show: () => (
    <Toast
      variant="success"
      title="Invoice sent"
      description="Omar Haddad gets it in a minute."
      closeable
      onClose={nothing}
    />
  ),
  measures: [
    { name: 'Corners', find: '.superui-toast', property: 'border-radius', area: 'corner', side: 'top' },
    { name: 'Padding', find: '.superui-toast', property: 'padding-inline-start', area: 'start', side: 'start' },
    { name: 'Space next to the icon', find: '.superui-toast', property: 'gap', area: 'gap', side: 'bottom' },
  ],
} satisfies MeasureDrawing;
