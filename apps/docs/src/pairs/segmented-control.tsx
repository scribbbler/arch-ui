import React from 'react';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <SegmentedControl
          aria-label="View"
          activeId="list"
          onChange={nothing}
          options={[
            { id: 'list', label: 'List' },
            { id: 'board', label: 'Board' },
            { id: 'map', label: 'Map' },
          ]}
        />
      ),
      reason: 'One word for each option.',
    },
    dont: {
      show: () => (
        <SegmentedControl
          aria-label="View"
          activeId="list"
          onChange={nothing}
          options={[
            { id: 'list', label: 'Show as a list' },
            { id: 'board', label: 'Show as a board' },
            { id: 'map', label: 'Show on a map' },
          ]}
        />
      ),
      reason: 'Long words hide the last option.',
    },
  },
] satisfies Pair[];
