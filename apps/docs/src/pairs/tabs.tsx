import React from 'react';
import { Tabs } from '../../../../packages/components/src/Tabs';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Tabs
          aria-label="Project"
          activeValue="do-files"
          onChange={nothing}
          tabs={[
            { value: 'do-files', label: 'Files', content: '' },
            { value: 'do-tasks', label: 'Tasks', content: '' },
            { value: 'do-team', label: 'Team', content: '' },
          ]}
        />
      ),
      reason: 'Three tabs fit side by side.',
    },
    dont: {
      show: () => (
        <Tabs
          aria-label="Project"
          activeValue="dont-files"
          onChange={nothing}
          tabs={['Files', 'Tasks', 'Team', 'Invoices', 'Messages', 'Meetings', 'Reports', 'Settings'].map((label) => ({
            value: `dont-${label.toLowerCase()}`,
            label,
            content: '',
          }))}
        />
      ),
      reason: 'People miss the tabs that are out of sight.',
    },
  },
] satisfies Pair[];
