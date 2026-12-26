import React from 'react';
import { Accordion } from '../../../../packages/components/src/Accordion';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'medium',
  show: () => (
    <Accordion
      items={[
        { title: 'When does my plan renew?', content: 'On the first day of each month.' },
        { title: 'Can I change my plan?', content: 'Yes, at any time.' },
      ]}
    />
  ),
  measures: [
    {
      name: 'Above and below',
      find: '.superui-accordion .superui-accordion__trigger',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Sides',
      find: '.superui-accordion .superui-accordion__trigger',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Arrow',
      find: '.superui-accordion .superui-accordion__arrow',
      property: 'inline-size',
      area: 'whole',
      side: 'end',
    },
  ],
} satisfies MeasureDrawing;
