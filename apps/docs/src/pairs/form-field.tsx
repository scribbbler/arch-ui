import React from 'react';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <FormControl>
          <FormLabel>Phone number</FormLabel>
          <Input defaultValue="912" />
          <FormHelperText>Only for questions about your order.</FormHelperText>
        </FormControl>
      ),
      reason: 'The help stays while people type.',
    },
    dont: {
      show: () => (
        <FormControl>
          <FormLabel>Phone number</FormLabel>
          <Input placeholder="Only for questions about your order" />
        </FormControl>
      ),
      reason: 'Words inside the field are gone once people type.',
    },
  },
] satisfies Pair[];
