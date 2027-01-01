import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import type { AnatomyData } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';

export default [
  {
    width: 'medium',
    show: () => (
      <EmptyState
        className="docs-anatomy__edged"
        illustration={<ExampleBadge name="checklist" size={64} />}
        title="No files yet"
        description="Files that you upload show up here."
        action={<Button>Upload</Button>}
      />
    ),
    parts: [
      {
        name: 'Badge',
        need: 'optional',
        use: 'A small drawing of what belongs here.',
        find: '.superui-illustration-slot',
        side: 'end',
      },
      {
        name: 'Title',
        need: 'required',
        use: 'Says what is missing.',
        find: '.superui-empty-state__text .superui-heading',
        side: 'start',
      },
      {
        name: 'Description',
        need: 'optional',
        use: 'Says how to fill this place.',
        find: '.superui-empty-state__text .superui-paragraph',
        side: 'end',
      },
      {
        name: 'Action',
        need: 'optional',
        use: 'The first step.',
        find: '.superui-empty-state__action .superui-button',
        side: 'start',
      },
    ],
  },
] satisfies AnatomyData;
