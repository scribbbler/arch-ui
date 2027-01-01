import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { DndList } from '../../../../packages/components/src/DndList';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-small">
        <DndList
          aria-label="Tasks"
          onChange={nothing}
          removable
          hasMoveButtons
          items={[
            { id: 'a', label: 'Write' },
            { id: 'b', label: 'Check' },
            { id: 'c', label: 'Send' },
          ]}
        />
      </Box>
    ),
    parts: [
      {
        name: 'Item',
        need: 'required',
        use: 'One row that people can move.',
        find: '.superui-dnd-list__item',
        side: 'top',
      },
      {
        name: 'Handle',
        need: 'required',
        use: 'People drag the row by it.',
        find: '.superui-dnd-list__handle svg',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Names the row.',
        find: '.superui-dnd-list__item:last-child .superui-dnd-list__label',
        side: 'bottom',
      },
      {
        name: 'Move buttons',
        need: 'optional',
        use: 'Move the row without dragging.',
        find: '.superui-dnd-list__item:last-child :is(.superui-dnd-list__up, .superui-dnd-list__down) svg',
        side: 'bottom',
        isEvery: true,
      },
      {
        name: 'Remove button',
        need: 'optional',
        use: 'Takes the row off the list.',
        find: '.superui-dnd-list__item:last-child .superui-dnd-list__close svg',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
