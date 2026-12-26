import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { DateRangePicker } from '.';

const march = (day: number, hour = 0, minute = 0) => new Date(2026, 2, day, hour, minute);
const day = (name: RegExp) => screen.getByRole('button', { name, hidden: true });
const start = () => screen.getByRole('textbox', { name: 'Start date' });
const end = () => screen.getByRole('textbox', { name: 'End date' });
const time = (name: 'Start time' | 'End time') => screen.getByRole('combobox', { name });
const open = () => userEvent.click(screen.getByRole('button', { name: 'Open the calendar' }));
const pickTime = async (name: 'Start time' | 'End time', choice: string | RegExp) => {
  await userEvent.click(time(name));
  await userEvent.click(screen.getByRole('option', { name: choice }));
};

function setup(props: Partial<React.ComponentProps<typeof DateRangePicker>> = {}) {
  const onChange = vi.fn();
  const view = render(
    <DateRangePicker
      aria-label="Studio rental"
      showTime
      months={1}
      defaultValue={{ start: march(12, 9, 30), end: march(14, 17) }}
      onChange={onChange}
      {...props}
    />
  );
  return { onChange, ...view };
}

describe('DateRangePicker with times', () => {
  it('shows a time with each date', () => {
    setup();
    expect(start()).toHaveValue('03/12/2026, 09:30 AM');
    expect(end()).toHaveValue('03/14/2026, 05:00 PM');
  });

  it('keeps the times for new days, and stays open until Done', async () => {
    const { onChange } = setup();
    await open();
    await userEvent.click(day(/March 18/));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(18, 9, 30), end: null });
    expect(time('End time')).toHaveValue('05:00 PM');
    await userEvent.click(day(/March 20/));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(18, 9, 30), end: march(20, 17) });
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Open the calendar' })).toHaveFocus();
  });

  it('starts with nine to five, also for times chosen before the days', async () => {
    const { onChange } = setup({ defaultValue: { start: null, end: null }, minDate: march(1), maxDate: march(31) });
    await open();
    expect(time('Start time')).toHaveValue('09:00 AM');
    expect(time('End time')).toHaveValue('05:00 PM');
    await pickTime('Start time', '10:00 AM');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(day(/March 18/));
    await userEvent.click(day(/March 18/));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(18, 10), end: march(18, 17) });
  });

  it('offers only later times on one day, with how long each takes', async () => {
    setup({ defaultValue: { start: march(12, 9, 30), end: march(12, 11) } });
    await open();
    await userEvent.click(time('End time'));
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('10:00 AM30 min');
  });

  it('moves the end along when the start would pass it', async () => {
    const { onChange } = setup({ defaultValue: { start: march(12, 9), end: march(12, 11) } });
    await open();
    await pickTime('Start time', '03:00 PM');
    expect(onChange).toHaveBeenLastCalledWith({ start: march(12, 15), end: march(12, 17) });
    await pickTime('Start time', '11:00 PM');
    expect(onChange).toHaveBeenLastCalledWith({ start: march(12, 23), end: march(12, 23, 30) });
    await userEvent.click(time('Start time'));
    expect(screen.getAllByRole('option').at(-1)).toHaveTextContent('11:00 PM');
  });

  it('gives an end on the same day a later time', async () => {
    const { onChange } = setup({ defaultValue: { start: march(12, 18), end: march(14, 9) } });
    await open();
    await userEvent.click(day(/March 18/));
    await userEvent.click(day(/March 18/));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(18, 18), end: march(18, 19) });
  });

  it('reads typed times, and swaps a range typed backwards', async () => {
    const { onChange } = setup();
    await userEvent.clear(end());
    await userEvent.type(end(), '3/12/26 8:15 am{Enter}');
    expect(onChange).toHaveBeenLastCalledWith({ start: march(12, 8, 15), end: march(12, 9, 30) });
    await userEvent.clear(start());
    await userEvent.type(start(), '3/11/2026{Enter}');
    expect(onChange).toHaveBeenLastCalledWith({ start: march(11, 8, 15), end: march(12, 9, 30) });
  });

  it.each([
    ['03/12/2026, 09:30 AM', 'Choose March 12, 2026, 10:00 AM or later'],
    ['03/12/2026, 99:99 PM', /Write a date like/],
  ])('explains what is wrong with an end of %s', async (typed, message) => {
    const { onChange } = setup();
    await userEvent.clear(end());
    await userEvent.type(end(), typed);
    fireEvent.blur(end());
    expect(end()).toBeInvalid();
    expect(end()).toHaveAccessibleDescription(message);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('writes 24 hours', () => {
    setup({ timeFormat: '24', locale: 'en-GB' });
    expect(end()).toHaveValue('14/03/2026, 17:00');
  });

  it('has no accessibility violations while open, and renders on a server', async () => {
    const { container } = setup();
    await open();
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(<DateRangePicker aria-label="Rental" showTime />)).toContain('MM/DD/YYYY');
  });
});
