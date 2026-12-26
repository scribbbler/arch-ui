import React from 'react';
import { Breadcrumbs } from '../../../../packages/components/src/Breadcrumbs';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Breadcrumbs items={[{ label: 'Projects', href: '#' }, { label: 'Website', href: '#' }, { label: 'Report' }]} />
      ),
      reason: 'Short names stay on one line.',
    },
    dont: {
      show: () => (
        <Breadcrumbs
          items={[
            { label: 'All the projects of the team', href: '#' },
            { label: 'The new website for next year', href: '#' },
            { label: 'Report about the first month' },
          ]}
        />
      ),
      reason: 'Long names take several rows on a phone.',
    },
  },
] satisfies Pair[];
