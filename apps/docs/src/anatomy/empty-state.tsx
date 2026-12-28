import React from 'react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <EmptyState
        className="docs-anatomy__edged"
        icon={<FolderIcon />}
        title="No files yet"
        description="Files that you upload show up here."
        action={<Button>Upload</Button>}
      />
    ),
    parts: [
      {
        name: 'Icon',
        need: 'optional',
        use: 'A small picture of what belongs here, in a circle.',
        find: '.superui-empty-state__icon',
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
