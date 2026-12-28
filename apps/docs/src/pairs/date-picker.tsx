import React from 'react';
import { Calendar, type CalendarProps } from '../../../../packages/components/src/Calendar';
import { DateRangePicker, Datepicker } from '../../../../packages/components/src/Datepicker';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const march = (day: number) => new Date(2026, 2, day);

const field = (label: string, picker: React.ReactNode, error?: string) => (
  <FormControl invalid={error !== undefined}>
    <FormLabel>{label}</FormLabel>
    {picker}
    <FormErrorMessage>{error}</FormErrorMessage>
  </FormControl>
);

/** The calendar as it opens under a field. A real one would open over the page. */
const openCalendar = (props: CalendarProps) => (
  <div className="superui-datepicker__popover docs-guidance__in-place">
    <Inline justify="center">
      <Calendar aria-label="Calendar" cellSize="small" showMonthLists={false} {...props} />
    </Inline>
  </div>
);

const withCalendar = (top: React.ReactNode, props: CalendarProps) =>
  function OpenField() {
    return (
      <Stack gap="spacing-component-small">
        {top}
        {openCalendar(props)}
      </Stack>
    );
  };

const showInvoice = (label: string) =>
  function Invoice() {
    return (
      <Stack gap="spacing-component-medium">
        <Label>Invoice 1042</Label>
        {field(label, <Datepicker allowTyping defaultValue={march(27)} />)}
      </Stack>
    );
  };

/* "3.13." isn't a date, so the field shows it as its format. */
const showMistake = (error: string) => () => field('Date of the trip', <Datepicker formatString="3.13." defaultValue={march(3)} />, error);

export default [
  {
    isFull: true,
    do: {
      show: () => field('Passport valid until', <Datepicker allowTyping defaultValue={new Date(2034, 7, 14)} />),
      reason: 'People copy the date from their passport in a few seconds.',
    },
    dont: {
      show: withCalendar(field('Passport valid until', <Datepicker defaultValue={null} />), { defaultMonth: march(1) }),
      reason: 'It takes about 100 presses to get to 2034.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: withCalendar(field('Send on', <Datepicker defaultValue={march(12)} />), {
        minDate: march(12),
        defaultValue: march(12),
      }),
      reason: 'The days that are over are gray, so nobody can choose one.',
    },
    dont: {
      show: withCalendar(
        field('Send on', <Datepicker defaultValue={march(10)} />, 'Choose March 12, 2026 or later'),
        { defaultValue: march(10) },
      ),
      reason: 'Every day looks fine, and the error comes after people choose.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: () => field('Vacation', <DateRangePicker isOneField defaultValue={{ start: march(24), end: new Date(2026, 3, 8) }} />),
      reason: 'People choose the first and the last day in one calendar.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          {field('First day', <Datepicker defaultValue={new Date(2026, 3, 8)} />)}
          {field('Last day', <Datepicker defaultValue={march(24)} />)}
        </Stack>
      ),
      reason: 'Two fields don’t know each other. This vacation ends before it starts.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: { show: showInvoice('Due date'), reason: 'It says what happens on that day.' },
      dont: { show: showInvoice('Date'), reason: 'It could be the day it was sent, paid or due.' },
    },
  ],
  'Error messages': [
    {
      isFull: true,
      do: { show: showMistake('Write a date like March 13, 2026'), reason: 'People see how to write it, and try again.' },
      dont: { show: showMistake('Invalid date'), reason: 'People know that it’s wrong, but not what is right.' },
      hasBox: true,
    },
  ],
};
