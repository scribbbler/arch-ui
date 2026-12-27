import React from 'react';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Toggle checked onChange={nothing}>
            Email updates
          </Toggle>
          <Toggle checked={false} onChange={nothing}>
            Email updates
          </Toggle>
        </Stack>
      ),
      reason: 'The label stays the same. The switch shows the state.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Toggle checked onChange={nothing}>
            Email updates are on
          </Toggle>
          <Toggle checked={false} onChange={nothing}>
            Email updates are off
          </Toggle>
        </Stack>
      ),
      reason: '“Off” next to a switch can be the state or what happens next.',
    },
  },
] satisfies Pair[];
