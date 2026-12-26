import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <EmptyState
          title="No files yet"
          description="Files that you upload show up here."
          action={<Button size="compact">Upload</Button>}
        />
      ),
      reason: 'It says what goes here, and has one button.',
    },
    dont: {
      show: () => <EmptyState title="You haven’t added anything" />,
      reason: 'It sounds like blame, and shows no next step.',
    },
  },
] satisfies Pair[];
