import React from 'react';
import { Textarea } from '../../../../packages/components/src/Textarea';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'small',
  scale: 'medium',
  show: () => <Textarea rows={3} aria-label="Message" defaultValue="See you on Friday." />,
  measures: [
    {
      name: 'Corners',
      find: '.superui-textarea.superui-textarea--medium',
      property: 'border-radius',
      area: 'corner',
      side: 'top',
    },
    {
      name: 'Side padding',
      find: '.superui-textarea.superui-textarea--medium',
      property: 'padding-inline-start',
      area: 'start',
      side: 'start',
    },
  ],
} satisfies MeasureDrawing;
