import React from 'react';
import { DurationPicker } from '../../../../packages/components/src/DurationPicker';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../packages/components/src/FormControl';
import { Label } from '../../../../packages/components/src/Label';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import { Timepicker } from '../../../../packages/components/src/Timepicker';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

const field = (label: string, picker: React.ReactNode, error?: string) => (
  <FormControl invalid={error !== undefined}>
    <FormLabel>{label}</FormLabel>
    {picker}
    <FormErrorMessage>{error}</FormErrorMessage>
  </FormControl>
);

/** The start of a list as it opens under the field. A real one would open over the page. */
const showList = (label: string, times: string[], { chosen, error }: { chosen?: string; error?: string } = {}) =>
  function OpenList() {
    return (
      <Stack gap="spacing-component-small">
        {field(label, <Timepicker defaultValue={chosen ?? null} />, error)}
        <div className="superui-timepicker__dropdown docs-guidance__in-place">
          {times.map((time) => (
            <div
              key={time}
              className={`superui-timepicker__option${time === chosen ? ' superui-timepicker__option--selected' : ''}`}
            >
              {time}
            </div>
          ))}
        </div>
      </Stack>
    );
  };

const showConcert = (first: string, second: string) =>
  function Concert() {
    return (
      <Stack gap="spacing-component-medium">
        <Label>Concert on Friday</Label>
        {field(first, <Timepicker defaultValue="07:00 PM" />)}
        {field(second, <Timepicker defaultValue="08:30 PM" />)}
      </Stack>
    );
  };

export default [
  {
    isFull: true,
    do: {
      show: () => field('How long is the drive?', <DurationPicker defaultValue={90} />),
      reason: 'A duration picker shows hours and minutes, so it’s clearly a length.',
    },
    dont: {
      show: () => field('How long is the drive?', <Timepicker format="24" defaultValue="01:30" />),
      reason: 'It looks like the middle of the night.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showList('Meeting starts', ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM']),
      reason: 'With 30 minutes between them, people find a time fast. They can type any other.',
    },
    dont: {
      show: showList('Meeting starts', ['09:00 AM', '09:01 AM', '09:02 AM', '09:03 AM']),
      reason: 'With every minute, the list has 1,440 lines.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showList('Pick up your bike at', ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM'], { chosen: '09:00 AM' }),
      reason: 'The list starts when the shop opens.',
    },
    dont: {
      show: showList('Pick up your bike at', ['06:00 AM', '06:30 AM', '07:00 AM', '07:30 AM'], {
        chosen: '06:00 AM',
        error: 'We open at 09:00 AM',
      }),
      reason: 'The list offers a time, and then says that it’s wrong.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <RadioGroup legend="Haircut on Friday" name="pair-haircut" value="10:00 AM" onChange={nothing}>
          {['10:00 AM', '01:30 PM', '04:00 PM'].map((time) => (
            <Radio key={time} value={time}>
              {time}
            </Radio>
          ))}
        </RadioGroup>
      ),
      reason: 'All three free times are in sight.',
    },
    dont: {
      show: showList('Haircut on Friday', ['12:00 AM', '12:30 AM', '01:00 AM', '01:30 AM']),
      reason: 'The list has 48 times, and 45 of them are taken.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: { show: showConcert('Doors open', 'Music starts'), reason: 'People know what happens at each time.' },
      dont: { show: showConcert('Time 1', 'Time 2'), reason: 'People don’t know when they have to be there.' },
    },
  ],
};
