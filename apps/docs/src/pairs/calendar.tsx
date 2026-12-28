import React from 'react';
import { Calendar } from '../../../../packages/components/src/Calendar';
import { Datepicker } from '../../../../packages/components/src/Datepicker';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

const march = (day: number) => new Date(2026, 2, day);

const showBikeShop = (note?: string) =>
  function BikeShop() {
    return (
      <Stack gap="spacing-component-medium">
        <Label>Pick up your bike on</Label>
        <Calendar
          aria-label="Pick up your bike on"
          cellSize="small"
          showMonthLists={false}
          defaultValue={march(12)}
          isDateBlocked={(date) => date.getDay() === 0}
        />
        {note && <Paragraph size="small">{note}</Paragraph>}
      </Stack>
    );
  };

const showFamily = (note?: string) =>
  function Family() {
    return (
      <Stack gap="spacing-component-medium">
        <Label>Our family</Label>
        <Calendar
          aria-label="Our family"
          cellSize="small"
          showMonthLists={false}
          defaultValue={march(12)}
          getDayMark={(date) => (date.getMonth() === 2 && [5, 14, 19, 27].includes(date.getDate()) ? 'Something is planned' : null)}
        />
        {note && <Paragraph size="small">{note}</Paragraph>}
      </Stack>
    );
  };

const showDayOff = (date: React.ReactNode) =>
  function DayOff() {
    return (
      <Stack gap="spacing-component-large">
        <FormControl>
          <FormLabel>Name</FormLabel>
          <Input defaultValue="Ada Reed" />
        </FormControl>
        {date}
        <FormControl>
          <FormLabel>Email</FormLabel>
          <Input defaultValue="ada@example.com" />
        </FormControl>
      </Stack>
    );
  };

export default [
  {
    do: { show: showBikeShop('We are closed on Sundays.'), reason: 'One short sentence explains the days that are crossed out.' },
    dont: { show: showBikeShop(), reason: 'People wonder if Sundays are full, closed or broken.' },
  },
  {
    isFull: true,
    do: {
      show: showDayOff(
        <FormControl>
          <FormLabel>Day off</FormLabel>
          <Datepicker allowTyping defaultValue={march(12)} />
        </FormControl>,
      ),
      reason: 'A date picker takes one line, and opens when people need it.',
    },
    dont: {
      show: showDayOff(
        <Stack gap="spacing-component-small">
          <Label>Day off</Label>
          <Calendar aria-label="Day off" cellSize="small" showMonthLists={false} defaultValue={march(12)} />
        </Stack>,
      ),
      reason: 'A whole month stands between two short answers.',
    },
  },
  {
    do: { show: showFamily('A dot means that something is planned.'), reason: 'People know what a dot is for.' },
    dont: { show: showFamily(), reason: 'It could be a birthday, a holiday or a free day.' },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <FormControl>
          <FormLabel>Date of birth</FormLabel>
          <Datepicker allowTyping defaultValue={new Date(1984, 5, 21)} />
        </FormControl>
      ),
      reason: 'People know it by heart, type eight digits, and are done.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Label>Date of birth</Label>
          <Calendar aria-label="Date of birth" cellSize="small" showMonthLists={false} defaultMonth={march(1)} />
        </Stack>
      ),
      reason: 'It takes about 500 presses to go back to 1984.',
    },
  },
] satisfies Pair[];
