import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Calendar, RangeCalendar } from '../Calendar';
import { createStyleResolver } from '../test-utils/cascade';
import { DateRangePicker, Datepicker, type DateRangePickerProps, type DatepickerProps } from '.';

const march = (day: number, hour = 0, minute = 0) => new Date(2026, 2, day, hour, minute);
const day = (name: RegExp) => screen.getByRole('button', { name });
const button = (name: string) => screen.getByRole('button', { name });
const isDay = (wanted: Date) => expect.objectContaining({ start: expect.any(Date), end: wanted });

describe('with an Apply button', () => {
  const setup = (props: Partial<DatepickerProps> = {}) => {
    const onChange = vi.fn();
    render(<Datepicker aria-label="Class date" needsApply defaultValue={march(4)} onChange={onChange} {...props} />);
    return onChange;
  };

  it('changes a date only after Apply', async () => {
    const onChange = setup();
    const field = screen.getByRole('combobox');
    await userEvent.click(field);
    await userEvent.click(day(/March 9, /));
    expect(field).toHaveValue('03/04/2026');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(button('Apply'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(march(9));
    expect(field).toHaveFocus();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each([
    ['Cancel', () => userEvent.click(button('Cancel'))],
    ['Escape', () => userEvent.keyboard('{Escape}')],
    ['a press beside it', () => userEvent.click(document.body)],
  ])('changes nothing with %s, and starts over', async (_, leave) => {
    const onChange = setup();
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(day(/March 9, /));
    await leave();
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('combobox'));
    expect(day(/March 4, /).parentElement).toHaveAttribute('aria-selected', 'true');
    expect(day(/March 9, /).parentElement).toHaveAttribute('aria-selected', 'false');
  });

  it('can not apply nothing, and has one button to finish with a time', async () => {
    setup({ defaultValue: null, defaultMonth: undefined, showTime: true } as Partial<DatepickerProps>);
    await userEvent.click(screen.getByRole('combobox'));
    expect(button('Apply')).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Done' })).toBeNull();
  });

  it('waits for both ends of a range, and for its times', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <DateRangePicker aria-label="Rental" needsApply showTime months={1} defaultValue={{ start: march(4, 9), end: march(6, 17) }} onChange={onChange} />
    );
    await userEvent.click(button('Open the calendar'));
    await userEvent.click(day(/March 10, /));
    expect(button('Apply')).toBeDisabled();
    await userEvent.click(day(/March 12, /));
    await userEvent.click(screen.getByRole('combobox', { name: 'End time' }));
    await userEvent.click(screen.getByRole('option', { name: '06:00 PM' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
    await userEvent.click(button('Apply'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: march(10, 9), end: march(12, 18) });
  });
});

describe('with one end locked', () => {
  const setup = (props: Partial<DateRangePickerProps> = {}) => {
    const onChange = vi.fn();
    render(
      <DateRangePicker aria-label="Rental" lockedDate="start" months={1} clearable minDate={march(10)} defaultValue={{ start: march(4), end: march(12) }} onChange={onChange} {...props} />
    );
    return onChange;
  };

  it('changes only the end, also when the start is over', async () => {
    const onChange = setup();
    expect(screen.getByRole('textbox', { name: 'Start date' })).toHaveAttribute('readonly');
    await userEvent.click(button('Open the calendar'));
    expect(day(/March 12, /)).toHaveFocus();
    expect(day(/March 9, /)).toBeDisabled();
    await userEvent.click(day(/March 20, /));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(4), end: march(20) });
    await userEvent.click(button('Clear the date'));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(4), end: null });
  });

  it('checks a typed end, and days in between that are taken', async () => {
    const onChange = setup({ isDateBlocked: (date) => date.getDate() === 15 });
    const end = screen.getByRole('textbox', { name: 'End date' });
    await userEvent.clear(end);
    await userEvent.type(end, '03/18/2026{Enter}');
    expect(end).toHaveAccessibleDescription("This date isn't available");
    await userEvent.clear(end);
    await userEvent.type(end, '03/02/2026{Enter}');
    expect(end).toHaveAccessibleDescription('Choose March 10, 2026 or later');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('works the other way around on a page', async () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="Rental" lockedDate="end" defaultValue={{ start: march(10), end: march(14) }} onChange={onChange} quickChoices={[{ label: 'All month', value: { start: march(1), end: march(31) } }]} />);
    expect(day(/March 16, /)).toBeDisabled();
    expect(button('All month')).toBeDisabled();
    await userEvent.click(day(/March 3, /));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(3), end: march(14) });
  });
});

describe('in one field', () => {
  const setup = (props: Partial<DateRangePickerProps> = {}) => {
    const onChange = vi.fn();
    const view = render(<DateRangePicker aria-label="Rental" isOneField onChange={onChange} {...props} />);
    return { onChange, field: screen.getByRole('textbox', { name: 'Start and end date' }), ...view };
  };

  it('shows and reads both dates', async () => {
    const { onChange, field, container } = setup();
    expect(screen.getAllByRole('textbox')).toHaveLength(1);
    expect(field).toHaveAttribute('placeholder', 'MM/DD/YYYY – MM/DD/YYYY');
    await userEvent.type(field, '3/14/2026 - 3/20/2026{Enter}');
    expect(onChange).toHaveBeenLastCalledWith({ start: march(14), end: march(20) });
    expect(field).toHaveValue('03/14/2026 – 03/20/2026');
    await userEvent.clear(field);
    await userEvent.type(field, '03/20/2026–03/14/2026{Enter}');
    expect(field).toHaveValue('03/14/2026 – 03/20/2026');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reads times too, and explains what is missing', async () => {
    const { onChange, field } = setup({ showTime: true, minDate: march(1) });
    await userEvent.type(field, '03/14/2026, 9:30 am – 03/14/2026, 5 pm{Enter}');
    expect(onChange).toHaveBeenLastCalledWith({ start: march(14, 9, 30), end: march(14, 17) });
    await userEvent.clear(field);
    await userEvent.type(field, '03/14/2026{Enter}');
    expect(field).toHaveAccessibleDescription('Write two dates like March 1, 2026, 09:00 AM – March 1, 2026, 05:00 PM');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('can be emptied, and filled from the calendar', async () => {
    const { onChange, field } = setup({ clearable: true, months: 1, defaultValue: { start: march(4), end: march(6) } });
    await userEvent.click(button('Clear the date'));
    expect(field).toHaveValue('');
    await userEvent.keyboard('{ArrowDown}');
    act(() => undefined);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith({ start: null, end: null });
  });

  it('keeps a locked date', async () => {
    const { onChange, field } = setup({ lockedDate: 'start', defaultValue: { start: march(4), end: march(6) } });
    await userEvent.clear(field);
    await userEvent.type(field, '03/05/2026 – 03/09/2026{Enter}');
    expect(field).toHaveAccessibleDescription("This date isn't available");
    await userEvent.clear(field);
    await userEvent.type(field, '03/04/2026 – 03/09/2026{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(isDay(march(9)));
  });
});

describe('how the calendar looks', () => {
  it('puts a mark with words on a day', () => {
    render(<Calendar aria-label="Meetings" value={march(4)} getDayMark={(date) => (date.getDate() === 9 ? '2 meetings' : null)} />);
    const marked = day(/March 9, 2026, 2 meetings$/);
    expect(marked.querySelector('.superui-datepicker__day-mark')).not.toBeNull();
    expect(document.querySelectorAll('.superui-datepicker__day-mark')).toHaveLength(1);
  });

  it('can have smaller days', () => {
    const resolveStyle = createStyleResolver(['Calendar/Calendar.css']);
    render(<Calendar aria-label="Meetings" value={march(4)} cellSize="compact" />);
    expect(resolveStyle(day(/March 4, /), 'block-size')).toBe('var(--size-control-small)');
  });

  it('can stack the months, with both buttons at the top', () => {
    render(<Calendar aria-label="Meetings" value={march(4)} months={3} monthLayout="stacked" showMonthLists={false} />);
    expect(screen.getAllByRole('grid')).toHaveLength(3);
    const first = screen.getByText('March 2026').parentElement;
    expect(first).toContainElement(button('Previous month'));
    expect(first).toContainElement(button('Next month'));
  });
});

describe('a locked date with a time', () => {
  const at = (first: Date | null, last: Date | null) => ({ start: first, end: last });
  const setup = (props: Partial<DateRangePickerProps>) => {
    const onChange = vi.fn();
    render(<DateRangePicker aria-label="Rental" locale="en-US" showTime timeFormat="24" months={1} onChange={onChange} {...props} />);
    return onChange;
  };
  const type = async (name: string, text: string) => {
    const field = screen.getByRole('textbox', { name });
    await userEvent.clear(field);
    await userEvent.type(field, `${text}{Enter}`);
    return field;
  };

  it('is never swapped with an end that is too early', async () => {
    const onChange = setup({ lockedDate: 'start', defaultValue: at(march(4, 10), march(6, 10)) });
    const field = await type('End date', '03/04/2026, 09:00');
    expect(field).toHaveAccessibleDescription('Choose March 4, 2026, 10:30 or later');
    expect(onChange).not.toHaveBeenCalled();
    await type('End date', '03/04/2026, 12:00');
    expect(onChange).toHaveBeenLastCalledWith(at(march(4, 10), march(4, 12)));
  });

  it('is never swapped with a start that is too late', async () => {
    const onChange = setup({ lockedDate: 'end', defaultValue: at(march(2, 9), march(4, 17)) });
    const field = await type('Start date', '03/04/2026, 18:00');
    expect(field).toHaveAccessibleDescription('Choose March 4, 2026, 16:30 or earlier');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('is never swapped in one field', async () => {
    const onChange = setup({ isOneField: true, lockedDate: 'end', defaultValue: at(march(2, 9), march(4, 17)) });
    await type('Start and end date', '03/04/2026, 18:00 – 03/04/2026, 17:00');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('limits the times in the list, and moves the start instead', async () => {
    /* The seconds of the date that stays are kept too. */
    const end = new Date(2026, 2, 4, 8, 0, 30);
    const onChange = setup({ lockedDate: 'end', defaultValue: at(march(2, 9), end) });
    await userEvent.click(button('Open the calendar'));
    await userEvent.click(day(/^\D*March 4, 2026/));
    expect(onChange).toHaveBeenLastCalledWith(at(march(4, 7), end));
    await userEvent.click(screen.getByRole('combobox', { name: 'Start time' }));
    const times = screen.getAllByRole('option').map((option) => option.textContent);
    expect(times.at(-1)).toBe('07:30');
    await userEvent.click(screen.getByRole('option', { name: '07:30' }));
    expect(onChange).toHaveBeenLastCalledWith(at(march(4, 7, 30), end));
  });

  it.each([
    ['start', at(march(4, 23, 45), march(6, 10))],
    ['end', at(march(2, 9), march(4))],
  ] as const)('offers no day without time left beside a locked %s', async (lockedDate, defaultValue) => {
    setup({ lockedDate, defaultValue });
    await userEvent.click(button('Open the calendar'));
    expect(day(/March 4, 2026/)).toBeDisabled();
  });
});

it('keeps the days of another month readable', () => {
  render(<Calendar aria-label="Meetings" value={march(4)} />);
  const outside = document.querySelector('.superui-datepicker__day--outside:not(:disabled)') as Element;
  const getStyle = createStyleResolver(['Calendar/Calendar.css'], { queries: { '(width < 1024px)': false } });
  expect(getStyle(outside, 'color')).toBe('var(--datepicker-cell-text-outside)');
  expect(getStyle(outside, 'color', ['active'])).toBe('var(--color-text-default)');
});
