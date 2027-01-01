import React from 'react';
import { TreeView } from '../../../../packages/components/src/TreeView';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: () => (
      <TreeView
        aria-label="Folders"
        showGuides
        selectedId="report"
        items={[
          {
            id: 'work',
            label: 'Work',
            isExpanded: true,
            endEnhancer: '2',
            children: [
              { id: 'report', label: 'Report' },
              { id: 'budget', label: 'Budget' },
            ],
          },
          { id: 'home', label: 'Home', children: [{ id: 'photos', label: 'Photos' }] },
        ]}
      />
    ),
    parts: [
      {
        name: 'Arrow',
        need: 'required',
        use: 'Opens and closes a branch.',
        find: '.superui-tree-view__toggle',
        side: 'start',
      },
      {
        name: 'End content',
        need: 'optional',
        use: 'A count or a small button.',
        find: '.superui-tree-view__end',
        side: 'end',
      },
      {
        name: 'Selected item',
        need: 'optional',
        use: 'The item people chose.',
        find: '.superui-tree-view__node--selected .superui-tree-view__node-content',
        side: 'end',
      },
      {
        name: 'Guides',
        need: 'optional',
        use: 'Lines that show what belongs together.',
        find: '.superui-tree-view__group',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Names the item.',
        find: '.superui-tree-view > :last-child .superui-tree-view__label',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
