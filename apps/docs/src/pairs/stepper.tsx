import React from 'react';
import { Stack } from '../../../../packages/components/src/Stack';
import { Stepper } from '../../../../packages/components/src/Stepper';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <strong>Seats, up to 12</strong>
          <Stepper value={2} max={12} onChange={nothing} aria-label="Seats" />
        </Stack>
      ),
      reason: 'The label says what the number is for.',
    },
    dont: {
      show: () => <Stepper value={2} max={12} onChange={nothing} aria-label="Seats" />,
      reason: 'The number alone says nothing.',
    },
  },
] satisfies Pair[];
