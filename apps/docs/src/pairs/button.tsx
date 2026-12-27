import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Inline gap="spacing-component-small">
          <Button>Send invoice</Button>
          <Button kind="tertiary">Cancel</Button>
        </Inline>
      ),
      reason: 'One primary button shows what to do next.',
    },
    dont: {
      show: () => (
        <Inline gap="spacing-component-small">
          <Button>Send invoice</Button>
          <Button>Cancel</Button>
        </Inline>
      ),
      reason: 'With two primary buttons, neither one stands out.',
    },
  },
] satisfies Pair[];
