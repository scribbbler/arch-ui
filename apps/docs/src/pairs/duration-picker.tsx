import React from 'react';
import { DurationPicker, type DurationPickerProps } from '../../../../packages/components/src/DurationPicker';
import { FormControl, FormErrorMessage, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Timepicker } from '../../../../packages/components/src/Timepicker';
import type { Pair } from '../components/Pairs';

const show = (label: string, picker: DurationPickerProps, { hint, error }: { hint?: string; error?: string } = {}) =>
  function Length() {
    return (
      <FormControl invalid={error !== undefined}>
        <FormLabel>{label}</FormLabel>
        <DurationPicker {...picker} />
        {hint && <FormHelperText>{hint}</FormHelperText>}
        <FormErrorMessage>{error}</FormErrorMessage>
      </FormControl>
    );
  };

export default [
  {
    isFull: true,
    do: {
      show: show('How long is your meeting?', { defaultValue: 90 }),
      reason: 'The units say that it’s a length.',
    },
    dont: {
      show: () => (
        <FormControl>
          <FormLabel>How long is your meeting?</FormLabel>
          <Timepicker format="24" defaultValue="01:30" />
        </FormControl>
      ),
      reason: 'A time picker asks when, not how long. This looks like the middle of the night.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Length of the call', { units: ['minutes'], defaultValue: 30 }),
      reason: 'Most calls take 30 minutes, so most people just go on.',
    },
    dont: {
      show: show('Length of the call', { units: ['minutes'], defaultValue: 0 }),
      reason: 'No call takes 0 minutes, so everyone has to change it.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Length of the break', { units: ['minutes'], defaultValue: 15 }),
      reason: 'A break only needs minutes.',
    },
    dont: {
      show: show('Length of the break', { units: ['days', 'hours', 'minutes'], defaultValue: 15 }),
      reason: 'Nobody takes a coffee break for days, and the zeros are in the way.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('How long do you want the boat?', { defaultValue: 180 }, { hint: '30 minutes to 8 hours' }),
      reason: 'People know what works before they type.',
    },
    dont: {
      show: show('How long do you want the boat?', { defaultValue: 600 }, { error: 'Choose 8 hr or less' }),
      reason: 'The first time people hear of the limit is in an error.',
    },
    hasBox: true,
  },
] satisfies Pair[];
