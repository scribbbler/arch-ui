import React from 'react';
import { Link } from '../../../../packages/components/src/Link';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'large',
    show: () => (
      <Link href="#" external>
        Read the report
      </Link>
    ),
    parts: [
      { name: 'Link', need: 'required', use: 'Its words say where it goes.', find: '.superui-link', side: 'start' },
      {
        name: 'External icon',
        need: 'optional',
        use: 'Says that the link leaves this site.',
        find: '.superui-link__external-icon',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
