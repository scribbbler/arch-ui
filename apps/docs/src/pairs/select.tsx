import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Select } from '../../../../packages/components/src/Select';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

const languages = [<option key="danish">Danish</option>, <option key="english">English</option>];

export default [
  {
    do: {
      show: () => (
        <Box width="size-container-xsmall">
          <FormControl>
            <FormLabel>Language</FormLabel>
            <Select placeholder="Choose a language">{languages}</Select>
          </FormControl>
        </Box>
      ),
      reason: 'The hint shows that nothing is chosen yet.',
    },
    dont: {
      show: () => (
        <Box width="size-container-xsmall">
          <FormControl>
            <FormLabel>Language</FormLabel>
            <Select>{languages}</Select>
          </FormControl>
        </Box>
      ),
      reason: 'The first answer looks chosen, but nobody chose it.',
    },
  },
  {
    do: {
      show: () => (
        <RadioGroup legend="Pay" name="select-pair" value="monthly" onChange={nothing}>
          <Radio value="monthly">Every month</Radio>
          <Radio value="yearly">Every year</Radio>
        </RadioGroup>
      ),
      reason: 'With two answers, a radio shows both at once.',
    },
    dont: {
      show: () => (
        <Box width="size-container-xsmall">
          <FormControl>
            <FormLabel>Pay</FormLabel>
            <Select>
              <option>Every month</option>
              <option>Every year</option>
            </Select>
          </FormControl>
        </Box>
      ),
      reason: 'The second answer is hidden until people open the list.',
    },
  },
] satisfies Pair[];
