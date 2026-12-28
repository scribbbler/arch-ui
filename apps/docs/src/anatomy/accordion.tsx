import React from 'react';
import { Accordion } from '../../../../packages/components/src/Accordion';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    hasPhoneNumbers: true,
    show: () => (
      <Accordion
        defaultExpanded={[0]}
        items={[
          { title: 'When do I pay?', content: 'On the first day.' },
          { title: 'How do I stop?', content: 'Yes, at any time.' },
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
        find: '.superui-accordion__trigger > span',
        side: 'top',
        outline: 'words',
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
        outline: 'words',
      },
    ],
  },
] satisfies AnatomyData;
