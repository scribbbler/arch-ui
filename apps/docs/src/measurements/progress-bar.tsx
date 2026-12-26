import React from 'react';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'medium',
  show: () => <ProgressBar label="Uploading files" value={65} />,
  measures: [
    {
      name: 'Height',
      find: '.superui-progressbar.superui-progressbar--md',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
  ],
} satisfies MeasureDrawing;
