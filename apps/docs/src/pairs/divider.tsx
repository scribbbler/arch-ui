import React from 'react';
import { Divider } from '../../../../packages/components/src/Divider';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <strong>Address</strong>
          <span>12 Mill Lane</span>
          <Divider />
          <strong>Payment</strong>
          <span>Visa, ends in 4242</span>
        </Stack>
      ),
      reason: 'A heading tells everyone that a new part starts.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <span>12 Mill Lane</span>
          <Divider />
          <span>Visa, ends in 4242</span>
        </Stack>
      ),
      reason: 'Some people won’t see the faint line.',
    },
  },
] satisfies Pair[];
