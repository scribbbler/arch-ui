import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { DateRangePicker, Datepicker } from '../Datepicker';
import { Timepicker } from '../Timepicker';
import { TimezonePicker } from '../TimezonePicker';

/* Every rule of axe is on here, closed and open. */

const day = new Date(2026, 2, 12);

const pickers: Array<[string, React.ReactElement, string]> = [
  ['Datepicker', <Datepicker aria-label="Field" value={day} />, 'Field'],
  ['Datepicker with a time', <Datepicker aria-label="Field" showTime value={day} />, 'Field'],
  ['Datepicker with typing', <Datepicker aria-label="Field" allowTyping clearable value={day} />, 'Open the calendar'],
  ['DateRangePicker', <DateRangePicker aria-label="Range" clearable value={{ start: day, end: day }} />, 'Open the calendar'],
  ['Timepicker', <Timepicker aria-label="Field" value="09:30 AM" />, 'Field'],
  ['Timepicker with typing', <Timepicker aria-label="Field" allowTyping clearable value="09:30 AM" />, 'Open the list of times'],
  ['TimezonePicker', <TimezonePicker aria-label="Field" clearable date={day} value="Europe/Paris" />, 'Field'],
];

describe('date and time fields have no accessibility problems', () => {
  it.each(pickers)('%s, closed and open', async (_, element, opener) => {
    const { container } = render(element);
    const control = screen.getByLabelText(opener);
    expect(control).toHaveAttribute('aria-expanded', 'false');
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(control);
    expect(control).toHaveAttribute('aria-expanded', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each([
    ['Datepicker, read-only', <Datepicker aria-label="Field" readOnly value={day} />],
    ['Datepicker, disabled', <Datepicker aria-label="Field" disabled />],
    ['Timepicker, read-only', <Timepicker aria-label="Field" readOnly value="09:30 AM" />],
    ['Timepicker, control of the device', <Timepicker aria-label="Field" deviceControl value="09:30 AM" />],
  ])('%s', async (_, element) => {
    const { container } = render(element);
    expect(await axe(container)).toHaveNoViolations();
  });
});
