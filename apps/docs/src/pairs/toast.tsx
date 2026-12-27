import React from 'react';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toast } from '../../../../packages/components/src/Toast';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => <Toast variant="success" title="Three photos saved" />,
      reason: 'One toast says it for all of them.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-xsmall">
          <Toast variant="success" title="Photo saved" />
          <Toast variant="success" title="Photo saved" />
          <Toast variant="success" title="Photo saved" />
        </Stack>
      ),
      reason: 'One toast for each photo covers the page.',
    },
  },
] satisfies Pair[];
