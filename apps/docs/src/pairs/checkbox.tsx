import React from 'react';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Checkbox checked onChange={nothing}>
          Remind me
        </Checkbox>
      ),
      reason: 'The label says what a tick does.',
    },
    dont: {
      show: () => (
        <Checkbox checked onChange={nothing}>
          Don’t remind me
        </Checkbox>
      ),
      reason: 'A tick that turns something off is hard to follow.',
    },
  },
] satisfies Pair[];
