import React from 'react';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <RadioGroup legend="Seat" name="pair-do" value="none" onChange={nothing}>
          <Radio value="window">Window</Radio>
          <Radio value="aisle">Aisle</Radio>
          <Radio value="none">No preference</Radio>
        </RadioGroup>
      ),
      reason: 'People can say that they don’t mind.',
    },
    dont: {
      show: () => (
        <RadioGroup legend="Seat" name="pair-dont" value="window" onChange={nothing}>
          <Radio value="window">Window</Radio>
          <Radio value="aisle">Aisle</Radio>
        </RadioGroup>
      ),
      reason: 'Once people pick one, they can’t go back to none.',
    },
  },
] satisfies Pair[];
