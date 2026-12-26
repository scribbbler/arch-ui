import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Datepicker, type DatepickerProps } from '../Datepicker';
import { Timepicker, type TimepickerProps } from '../Timepicker';

const march = (day: number, hour = 0, minute = 0) => new Date(2026, 2, day, hour, minute);
const column = (name: string) => screen.getByRole('listbox', { name });
const selected = (name: string) => column(name).querySelector('[aria-selected="true"]')?.textContent;
const field = () => screen.getByRole('combobox');
const done = () => userEvent.click(screen.getByRole('button', { name: 'Done' }));

const openTime = async (props: Partial<TimepickerProps> = {}) => {
  const onChange = vi.fn();
  const view = render(<Timepicker aria-label="Start" appearance="wheel" defaultValue="09:30 AM" onChange={onChange} {...props} />);
  await userEvent.click(field());
  return { onChange, ...view };
};
const openDate = async (props: Partial<DatepickerProps> = {}) => {
  const onChange = vi.fn();
  const view = render(<Datepicker aria-label="Day" appearance="wheel" defaultValue={march(31)} onChange={onChange} {...props} />);
  await userEvent.click(field());
  return { onChange, ...view };
};

afterEach(() => vi.useRealTimers());

describe('a wheel for a time', () => {
  it('stands at the time and takes focus', async () => {
    const { container } = await openTime();
    expect(field()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(column('Hour')).toHaveFocus();
    expect([selected('Hour'), selected('Minute'), selected('AM or PM')]).toEqual(['09', '30', 'AM']);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('works with the keys', async () => {
    const { onChange } = await openTime();
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('10:30 AM');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('10:00 AM');
    await userEvent.tab();
    await userEvent.keyboard('p');
    expect(onChange).toHaveBeenLastCalledWith('10:00 PM');
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(field()).toHaveFocus();
    expect(field()).toHaveValue('10:00 PM');
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('goes to a typed number', async () => {
    const { onChange } = await openTime({ format: '24', step: 5, defaultValue: '09:30' });
    await userEvent.keyboard('15');
    expect(onChange).toHaveBeenLastCalledWith('15:30');
    await userEvent.tab();
    await userEvent.keyboard('45');
    expect(onChange).toHaveBeenLastCalledWith('15:45');
  });

  it('stops where a finger lets go', async () => {
    const { onChange } = await openTime();
    vi.useFakeTimers();
    const hours = column('Hour');
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(36);
    hours.scrollTop = 36 * 11 + 4;
    fireEvent.scroll(hours);
    expect(onChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(200));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('11:30 AM');
    vi.restoreAllMocks();
  });

  it('stays within the limits', async () => {
    const { onChange } = await openTime({ minTime: '09:00', maxTime: '17:15' });
    expect(screen.getByRole('option', { name: '08' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(screen.getByRole('option', { name: '08' }));
    expect(onChange).not.toHaveBeenCalled();
    /* 9:30 PM is too late, so it goes to the last time it can. */
    await userEvent.click(screen.getByRole('option', { name: 'PM' }));
    expect(onChange).toHaveBeenLastCalledWith('05:00 PM');
  });

  it('gives an empty field a time only when people are done', async () => {
    const { onChange } = await openTime({ defaultValue: null });
    await userEvent.keyboard('{Escape}');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(field());
    await done();
    expect(onChange).toHaveBeenCalledExactlyOnceWith('09:00 AM');
  });
});

describe('a wheel for a date', () => {
  it('has a day, a month and a year in the order of the language', async () => {
    const { container } = await openDate({ locale: 'en-GB' });
    const names = screen.getAllByRole('listbox').map((list) => list.getAttribute('aria-label'));
    expect(names).toEqual(['Day', 'Month', 'Year']);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('goes to the last day of a shorter month', async () => {
    const { onChange } = await openDate();
    await userEvent.click(screen.getByRole('option', { name: 'April' }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 3, 30));
    expect(field()).toHaveValue('04/30/2026');
  });

  it('goes past blocked days, and has no years outside the limits', async () => {
    const { onChange } = await openDate({
      defaultValue: march(10),
      minDate: march(5),
      maxDate: new Date(2027, 0, 9),
      isDateBlocked: (date) => date.getDate() === 11,
    });
    expect(column('Year').children).toHaveLength(2);
    column('Day').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith(march(12));
    column('Year').focus();
    await userEvent.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith(new Date(2027, 0, 9));
  });

  it('has the day and the time in one wheel', async () => {
    const { onChange } = await openDate({ showTime: true, defaultValue: march(14, 14, 15), timeStep: 15 });
    expect(selected('Day')).toBe('Sat, Mar 14');
    await userEvent.click(screen.getByRole('option', { name: 'Sun, Mar 15' }));
    expect(onChange).toHaveBeenLastCalledWith(march(15, 14, 15));
    await userEvent.click(screen.getByRole('option', { name: 'AM' }));
    expect(onChange).toHaveBeenLastCalledWith(march(15, 2, 15));
    await done();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('can wait for Apply', async () => {
    const { onChange } = await openDate({ needsApply: true });
    await userEvent.click(screen.getByRole('option', { name: 'May' }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 4, 31));
  });

  it('starts today in an empty field', async () => {
    const { onChange } = await openDate({ defaultValue: null });
    await done();
    expect(onChange.mock.lastCall?.[0].toDateString()).toBe(new Date().toDateString());
  });
});
