import React from 'react';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Stepper, type StepperProps } from '../../../../packages/components/src/Stepper';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (label: string, props: StepperProps, limit?: string) => () => (
  <FormControl>
    <FormLabel>{label}</FormLabel>
    <Stepper {...props} />
    {limit && <FormHelperText>{limit}</FormHelperText>}
  </FormControl>
);

export default [
  {
    do: {
      show: show('Bottles', { defaultValue: 2, max: 24 }),
      reason: 'Whole numbers go up one by one.',
    },
    dont: {
      show: show('Price', { defaultValue: 1.75, step: 0.05, formatValue: (value) => `€${value.toFixed(2)}` }),
      reason: 'From €1.75 to €8.00 is a lot of presses. Use an input.',
    },
  },
  {
    do: {
      show: show('Seats', { defaultValue: 6, min: 1, max: 6 }, 'Up to 6'),
      reason: 'People know the limit before they reach it.',
    },
    dont: {
      show: show('Seats', { defaultValue: 6, min: 1, max: 6 }),
      reason: 'The plus button stops, and nobody knows why.',
    },
    hasBox: true,
  },
  {
    do: {
      show: show('Guests at the table', { defaultValue: 2, max: 12 }),
      reason: 'Two is right for most people, so they just go on.',
    },
    dont: {
      show: show('Guests at the table', { defaultValue: 0, max: 12 }),
      reason: 'Nobody books a table for zero, so everyone has to press.',
    },
    hasBox: true,
  },
  {
    do: {
      show: show('Copies', { defaultValue: 120, min: 1, max: 500, isEditable: true }),
      reason: 'People press the number and type 120.',
    },
    dont: {
      show: show('Copies', { defaultValue: 14, min: 1, max: 500 }),
      reason: 'After 13 presses, there are 106 to go.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      do: { show: show('Seats', { defaultValue: 2, max: 12 }), reason: 'The label says what the number is for.' },
      dont: {
        show: () => <Stepper defaultValue={2} max={12} aria-label="Seats" />,
        reason: 'Two of what? The number alone says nothing.',
      },
    },
  ],
};
