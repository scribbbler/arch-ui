import React, { StrictMode } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { FormControl } from '../FormControl';
import { Calendar, RangeCalendar } from '.';

const march = (day: number) => new Date(2026, 2, day);
const dayButton = (name: RegExp | string) => screen.getByRole('button', { name });
const said = () => document.querySelector('.superui-announcer')?.textContent;

afterEach(() => document.querySelectorAll('.superui-announcer').forEach((node) => node.remove()));

describe('Calendar', () => {
  it('chooses a day and remembers it', async () => {
    const onChange = vi.fn();
    render(<Calendar aria-label="Class date" defaultValue={march(12)} onChange={onChange} />);
    const group = screen.getByRole('group', { name: 'Class date' });
    expect(within(group).getByRole('grid', { name: 'March 2026' })).toBeInTheDocument();
    await userEvent.click(dayButton('Monday, March 16, 2026'));
    expect(onChange.mock.calls).toEqual([[march(16)]]);
    expect(dayButton('Monday, March 16, 2026').closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true');
  });

  it('has lists of months and years with little space, so both fit in one line on a phone', () => {
    render(<Calendar aria-label="Class date" defaultMonth={march(1)} />);
    const resolve = createStyleResolver(['Select/Select.css', 'Calendar/Calendar.css']);
    const list = screen.getByRole('combobox', { name: 'Month' });
    expect(resolve(list, 'padding-inline')).toBe(
      'var(--spacing-component-small) calc(var(--spacing-component-small) + var(--size-icon-medium) + var(--spacing-component-xsmall))'
    );
    const arrow = list.parentElement?.querySelector('.superui-select__chevron') as Element;
    expect(resolve(arrow, 'inset-inline-end')).toBe('var(--spacing-component-small)');
  });

  it('leaves the day to the app when the app keeps it', async () => {
    render(<Calendar aria-label="A" value={march(12)} />);
    await userEvent.click(dayButton('Monday, March 16, 2026'));
    expect(dayButton('Thursday, March 12, 2026').closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true');
  });

  it('moves with the keys, and has one tab stop for the days', async () => {
    const user = userEvent.setup();
    render(<Calendar aria-label="A" defaultValue={march(12)} showMonthLists={false} />);
    await user.tab();
    await user.tab();
    await user.tab();
    const at = () => document.activeElement?.getAttribute('aria-label');
    expect(at()).toBe('Thursday, March 12, 2026');
    for (const [key, name] of [
      ['{ArrowRight}', 'Friday, March 13, 2026'],
      ['{ArrowDown}', 'Friday, March 20, 2026'],
      ['{ArrowUp}', 'Friday, March 13, 2026'],
      ['{Home}', 'Sunday, March 8, 2026'],
      ['{End}', 'Saturday, March 14, 2026'],
      ['{ArrowLeft}', 'Friday, March 13, 2026'],
      ['{PageDown}', 'Monday, April 13, 2026'],
      ['{PageUp}', 'Friday, March 13, 2026'],
      ['{Shift>}{PageDown}{/Shift}', 'Saturday, March 13, 2027'],
    ]) {
      await user.keyboard(key);
      expect(at()).toBe(name);
    }
    expect(screen.getAllByRole('button').filter((button) => button.className.includes('__day') && button.tabIndex === 0)).toHaveLength(1);
  });

  it('jumps to a month and year', async () => {
    render(<Calendar aria-label="A" defaultValue={march(12)} minDate={new Date(2025, 0, 1)} maxDate={new Date(2027, 11, 31)} />);
    const year = screen.getByRole('combobox', { name: 'Year' });
    expect(within(year).getAllByRole('option').map((option) => option.textContent)).toEqual(['2025', '2026', '2027']);
    await userEvent.selectOptions(year, '2027');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Month' }), 'October');
    expect(screen.getByRole('grid', { name: 'October 2027' })).toBeInTheDocument();
  });

  it('says that a blocked day is not available, and does not choose it', async () => {
    const onChange = vi.fn();
    render(<Calendar aria-label="A" defaultValue={march(12)} isDateBlocked={(date) => date.getDay() === 0} minDate={march(4)} onChange={onChange} />);
    const blocked = dayButton('Sunday, March 15, 2026, not available');
    expect(blocked).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(blocked);
    blocked.focus();
    await userEvent.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(dayButton('Tuesday, March 3, 2026')).toBeDisabled();
  });

  it('offers quick choices, but none that is blocked', async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        aria-label="A"
        defaultMonth={march(1)}
        isDateBlocked={(date) => date.getDate() === 9}
        quickChoices={[{ label: 'Meeting', value: () => march(20) }, { label: 'Blocked', value: march(9) }]}
        onChange={onChange}
      />
    );
    expect(dayButton('Blocked')).toBeDisabled();
    await userEvent.click(dayButton('Meeting'));
    expect(onChange).toHaveBeenCalledWith(march(20));
    expect(dayButton('Meeting')).toHaveAttribute('aria-pressed', 'true');
  });

  it('speaks another language, with its first day of the week', () => {
    render(<Calendar aria-label="Kurs" locale="de" defaultValue={march(12)} />);
    expect(screen.getAllByRole('columnheader')[0]).toHaveAccessibleName('Montag');
    expect(dayButton('Donnerstag, 12. März 2026')).toBeInTheDocument();
  });

  it('keeps the lists apart from a form control around it', () => {
    render(
      <FormControl id="date" invalid required>
        <Calendar aria-label="A" defaultValue={march(12)} />
      </FormControl>
    );
    const month = screen.getByRole('combobox', { name: 'Month' });
    expect(month.id).not.toBe('date');
    expect(month).not.toBeRequired();
    expect(month).not.toBeInvalid();
  });

  it('takes a ref and a class name', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Calendar ref={ref} aria-label="A" className="mine" />);
    expect(ref.current).toHaveClass('superui-calendar', 'mine');
  });

  it('has no accessibility problems and renders on the server', async () => {
    const { container } = render(<StrictMode><Calendar aria-label="A" defaultValue={march(12)} isDateBlocked={(date) => date.getDate() === 3} /></StrictMode>);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(<Calendar aria-label="A" defaultValue={march(12)} />)).toContain('March 2026');
  });
});

describe('RangeCalendar', () => {
  it('asks for the end after the start, and says both', async () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="Rental" defaultMonth={march(1)} onChange={onChange} />);
    await userEvent.click(dayButton('Thursday, March 12, 2026'));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(12), end: null });
    await waitFor(() => expect(said()).toContain('Start date Thursday, March 12, 2026 chosen. Now choose an end date.'));
    await userEvent.click(dayButton('Monday, March 16, 2026'));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(12), end: march(16) });
    await waitFor(() => expect(said()).toContain('From Thursday, March 12, 2026 to Monday, March 16, 2026.'));
    expect(dayButton('Thursday, March 12, 2026, start date')).toBeInTheDocument();
    expect(dayButton('Monday, March 16, 2026, end date')).toBeInTheDocument();
    expect(screen.getAllByRole('gridcell', { selected: true })).toHaveLength(5);
  });

  it('turns a backwards range around', async () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="A" defaultValue={{ start: march(12), end: null }} onChange={onChange} />);
    await userEvent.click(dayButton('Monday, March 9, 2026'));
    expect(onChange).toHaveBeenCalledWith({ start: march(9), end: march(12) });
  });

  it('shows where the range would end', async () => {
    render(<RangeCalendar aria-label="A" defaultValue={{ start: march(12), end: null }} />);
    await userEvent.hover(dayButton('Saturday, March 14, 2026'));
    expect(document.querySelectorAll('.superui-datepicker__day--preview')).toHaveLength(3);
  });

  it('starts again instead of going over a blocked day', async () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="A" defaultValue={{ start: march(12), end: null }} isDateBlocked={(date) => date.getDate() === 15} onChange={onChange} />);
    await userEvent.click(dayButton('Tuesday, March 17, 2026'));
    expect(onChange).toHaveBeenCalledWith({ start: march(17), end: null });
  });

  it('shows several months with one pair of arrows', () => {
    render(<RangeCalendar aria-label="A" months={2} defaultMonth={march(1)} />);
    expect(screen.getAllByRole('grid').map((grid) => grid.getAttribute('aria-labelledby'))).toHaveLength(2);
    expect(screen.getByRole('grid', { name: 'April 2026' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Next month' })).toHaveLength(1);
  });

  it('has no accessibility problems', async () => {
    const { container } = render(<RangeCalendar aria-label="A" months={2} defaultValue={{ start: march(12), end: march(16) }} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Calendar styles', () => {
  const resolve = createStyleResolver(['Calendar/Calendar.css']);

  it('never cuts off a month or a year, and puts them on two lines without room', () => {
    /* The styles of Select come first, as in an app. A test has no layout, so this checks the rules. */
    const withSelect = createStyleResolver(['Select/Select.css', 'Calendar/Calendar.css']);
    render(<Calendar aria-label="A" locale="de" cellSize="small" defaultValue={march(12)} />);
    const month = screen.getByRole('combobox', { name: 'Month' });
    expect(withSelect(month, 'min-inline-size')).toBe('max-content');
    expect(withSelect(month.parentElement as Element, 'flex')).toBe('1 0 auto');
    expect(withSelect(month.parentElement?.parentElement as Element, 'flex-wrap')).toBe('wrap');
  });

  it('shows a range and a blocked day without color', () => {
    render(<RangeCalendar aria-label="A" defaultValue={{ start: march(12), end: march(16) }} isDateBlocked={(date) => date.getDate() === 3} />);
    const middle = dayButton('Saturday, March 14, 2026');
    const line = String(resolve(middle, 'border-block', [], '::before'));
    expect(line).toContain('solid');
    for (const theme of ['light', 'dark'] as const) {
      expect(contrast(line.slice(line.lastIndexOf('var(')), ['var(--color-background-default)'], theme)).toBeGreaterThanOrEqual(3);
    }
    expect(resolve(dayButton('Tuesday, March 3, 2026, not available'), 'text-decoration')).toBe('line-through');
  });
});
