import React from 'react';
import { Breadcrumbs } from '../../../../packages/components/src/Breadcrumbs';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    show: () => (
      <Breadcrumbs items={[{ label: 'Projects', href: '#' }, { label: 'Website', href: '#' }, { label: 'Report' }]} />
    ),
    parts: [
      {
        name: 'Link',
        need: 'required',
        use: 'Goes back to a page above this one.',
        find: '.superui-breadcrumbs__link',
        side: 'start',
      },
      {
        name: 'Separator',
        need: 'required',
        use: 'Sets the pages apart.',
        find: '.superui-breadcrumbs__separator',
        side: 'bottom',
      },
      {
        name: 'Current page',
        need: 'required',
        use: 'Where people are now.',
        find: '.superui-breadcrumbs__current',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
