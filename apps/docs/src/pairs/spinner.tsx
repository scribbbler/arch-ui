import React from 'react';
import { Inline } from '../../../../packages/components/src/Inline';
import { Spinner } from '../../../../packages/components/src/Spinner';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Inline gap="spacing-component-sm">
          <Spinner size="sm" />
          Saving your report…
        </Inline>
      ),
      reason: 'The words say what is going on.',
    },
    dont: { show: () => <Spinner size="sm" />, reason: 'Without words, nobody knows what they wait for.' },
  },
] satisfies Pair[];
