import React from 'react';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <FormControl>
          <FormLabel>Order number</FormLabel>
          <Input defaultValue="10" />
          <FormHelperText>For example 1042.</FormHelperText>
        </FormControl>
      ),
      reason: 'The example stays below the field.',
    },
    dont: {
      show: () => (
        <FormControl>
          <FormLabel>Order number</FormLabel>
          <Input placeholder="For example 1042" />
        </FormControl>
      ),
      reason: 'The example is gone once people type.',
    },
  },
] satisfies Pair[];
