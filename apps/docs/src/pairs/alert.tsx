import React from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => <Alert variant="warning" title="Two files didn’t upload" />,
      reason: 'One alert says everything.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-sm">
          <Alert variant="warning" title="A file didn’t upload" />
          <Alert variant="warning" title="Another file didn’t upload" />
        </Stack>
      ),
      reason: 'With two alerts, people read neither.',
    },
  },
] satisfies Pair[];
