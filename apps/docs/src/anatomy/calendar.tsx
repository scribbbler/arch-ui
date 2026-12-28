import React from 'react';
import { Calendar } from '../../../../packages/components/src/Calendar';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    show: () => <Calendar aria-label="Meeting date" defaultValue={new Date(2026, 2, 14)} />,
    /* Above the month, the choices would be in the way of a line. */
    real: () => (
      <Calendar
        aria-label="Meeting date"
        defaultValue={new Date(2026, 2, 14)}
        quickChoices={[{ label: 'Monday', value: new Date(2026, 2, 16) }]}
      />
    ),
    parts: [
      {
        name: 'Previous button',
        need: 'required',
        use: 'Goes back a month.',
        find: '.superui-datepicker__nav-btn',
        side: 'start',
      },
      {
        name: 'Month and year',
        need: 'required',
        use: 'The month people see. They can choose another.',
        find: '.superui-datepicker__month-lists',
        side: 'top',
      },
      {
        name: 'Next button',
        need: 'required',
        use: 'Goes to the next month.',
        find: '.superui-datepicker__header .superui-datepicker__nav-btn:last-of-type',
        side: 'end',
      },
      {
        name: 'Weekdays',
        need: 'required',
        use: 'Name the columns.',
        find: '.superui-datepicker__weekdays',
        side: 'end',
      },
      {
        name: 'Selected day',
        need: 'optional',
        use: 'The day people chose.',
        find: '[aria-selected="true"]',
        side: 'end',
      },
      {
        name: 'Quick choices',
        need: 'optional',
        use: 'Shortcuts to common days, above the month.',
        find: '.superui-datepicker__choices',
      },
    ],
  },
] satisfies AnatomyData;
