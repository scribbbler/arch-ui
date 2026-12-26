import React from 'react';
import { Accordion } from '../../../../packages/components/src/Accordion';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Accordion
        defaultExpanded={[0]}
        items={[
          { title: 'When does my plan renew?', content: 'On the first day of each month.' },
          { title: 'Can I change my plan?', content: 'Yes, at any time.' },
        ]}
      />
    ),
    parts: [
      {
        name: 'Item',
        need: 'required',
        use: 'A question with its answer.',
        find: '.superui-accordion__item',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Title',
        need: 'required',
        use: 'People press it to open the item.',
        find: '.superui-accordion__trigger',
        side: 'top',
      },
      {
        name: 'Arrow',
        need: 'required',
        use: 'Points up when the item is open.',
        find: '.superui-accordion__icon',
        side: 'end',
      },
      {
        name: 'Content',
        need: 'required',
        use: 'Shows when the item is open.',
        find: '.superui-accordion__content',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
