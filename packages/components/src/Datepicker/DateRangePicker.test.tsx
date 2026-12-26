import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { axe } from 'vitest-axe';
import { DateRangePicker, Datepicker } from '.';

const march = (day: number, hour = 0, minute = 0) => new Date(2026, 2, day, hour, minute);
const calendar = () => screen.queryByRole('dialog', { name: 'Calendar', hidden: true });
const dayButton = (name: string) => screen.getByRole('button', { name, hidden: true });
const opener = () => screen.getByRole('button', { name: 'Open the calendar' });

/** The same hint as FormErrorMessage has: a filled triangle that screen readers skip, then the text. */
function expectErrorHint(message: string) {
  const text = screen.getByText(message, { ignore: '.superui-announcer *' });
  const hint = text.closest('.superui-form-error-message') as HTMLElement;
  const icon = hint.querySelector('svg') as SVGElement;
  const { container } = render(<WarningIcon filled />);
  expect(icon.innerHTML).toBe(container.querySelector('svg')?.innerHTML);
  expect(icon).toHaveAttribute('aria-hidden', 'true');
  expect(icon.nextElementSibling).toBe(text);
}

afterEach(() => document.querySelectorAll('.superui-announcer').forEach((node) => node.remove()));

describe('Datepicker that people type in', () => {
  const setup = (props: Partial<React.ComponentProps<typeof Datepicker>> = {}) => {
    const onChange = vi.fn();
    render(<Datepicker aria-label="Class date" allowTyping defaultValue={null} onChange={onChange} {...props} />);
    return { onChange, field: screen.getByRole('textbox') };
  };

  it('reads the date when people leave the field', async () => {
    const { onChange, field } = setup();
    expect(field).toHaveAttribute('placeholder', 'MM/DD/YYYY');
    await userEvent.type(field, '3/4/26');
    expect(calendar()).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(field);
    expect(onChange.mock.calls).toEqual([[march(4)]]);
    expect(field).toHaveValue('03/04/2026');
  });

  it.each([
    ['soon', 'Write a date like March 4, 2026'],
    ['3/1/2026', 'Choose March 4, 2026 or later'],
    ['3/30/2026', 'Choose March 20, 2026 or earlier'],
    ['3/15/2026', "This date isn't available"],
  ])('explains what is wrong with %s', async (text, message) => {
    const { onChange, field } = setup({ minDate: march(4), maxDate: march(20), isDateBlocked: (date) => date.getDay() === 0 });
    await userEvent.type(field, `${text}{Enter}`);
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription(message);
    expectErrorHint(message);
    expect(field).toHaveValue(text);
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(document.querySelector('.superui-announcer')).toHaveTextContent(message));
    await userEvent.type(field, '1');
    expect(field).not.toBeInvalid();
  });

  it('sends a form with Enter, but not with a wrong date', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(<form onSubmit={onSubmit}><Datepicker aria-label="A" allowTyping defaultValue={null} /></form>);
    await userEvent.type(screen.getByRole('textbox'), 'x{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.clear(screen.getByRole('textbox'));
    await userEvent.type(screen.getByRole('textbox'), '3/4/2026{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('opens the calendar from its button and from the arrow keys, and goes back there', async () => {
    const { field } = setup({ defaultValue: march(12) });
    await userEvent.click(opener());
    expect(dayButton('Thursday, March 12, 2026')).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(opener()).toHaveFocus();
    field.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(calendar()).not.toBeNull();
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(field).toHaveFocus();
  });

  it('empties the field', async () => {
    const { onChange, field } = setup({ defaultValue: march(12), clearable: true });
    await userEvent.click(screen.getByRole('button', { name: 'Clear the date' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(field).toHaveValue('');
    expect(field).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear the date' })).toBeNull();
  });

  it('uses the order of the language', () => {
    const { field } = setup({ locale: 'de', defaultValue: march(4) });
    expect(field).toHaveValue('04.03.2026');
  });

  it('shows a read-only date that nothing can change', async () => {
    render(<Datepicker aria-label="A" readOnly clearable value={march(4)} />);
    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(calendar()).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Datepicker with a time', () => {
  it('keeps the calendar open for the time', async () => {
    const onChange = vi.fn();
    render(<Datepicker aria-label="Meeting" showTime defaultValue={march(12, 14, 30)} onChange={onChange} />);
    expect(screen.getByRole('combobox')).toHaveValue('03/12/2026, 02:30 PM');
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(dayButton('Friday, March 13, 2026'));
    expect(onChange).toHaveBeenLastCalledWith(march(13, 14, 30));
    await userEvent.click(screen.getByRole('combobox', { name: 'Time', hidden: true }));
    await userEvent.click(screen.getByRole('option', { name: '04:00 PM', hidden: true }));
    expect(onChange).toHaveBeenLastCalledWith(march(13, 16));
    await userEvent.click(screen.getByRole('button', { name: 'Done', hidden: true }));
    expect(calendar()).toBeNull();
  });

  it('reads a typed date and time', async () => {
    const onChange = vi.fn();
    render(<Datepicker aria-label="A" allowTyping showTime defaultValue={null} onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), '3/4/2026 9.15 pm{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(march(4, 21, 15));
    await userEvent.clear(screen.getByRole('textbox'));
    await userEvent.type(screen.getByRole('textbox'), '3/4/2026 99:99{Enter}');
    expect(screen.getByRole('textbox')).toBeInvalid();
  });
});

describe('DateRangePicker', () => {
  const setup = (props: Partial<React.ComponentProps<typeof DateRangePicker>> = {}) => {
    const onChange = vi.fn();
    render(<DateRangePicker aria-label="Rental" onChange={onChange} {...props} />);
    return { onChange, start: screen.getByRole('textbox', { name: 'Start date' }), end: screen.getByRole('textbox', { name: 'End date' }) };
  };

  it('takes both dates from the calendar, and closes after the second', async () => {
    const { onChange, start, end } = setup({ defaultValue: { start: march(2), end: march(3) } });
    await userEvent.click(opener());
    await userEvent.click(dayButton('Thursday, March 12, 2026'));
    expect(calendar()).not.toBeNull();
    expect(end).toHaveValue('');
    await userEvent.click(dayButton('Monday, March 16, 2026'));
    expect(calendar()).toBeNull();
    expect(onChange).toHaveBeenLastCalledWith({ start: march(12), end: march(16) });
    expect([start, end].map((field) => (field as HTMLInputElement).value)).toEqual(['03/12/2026', '03/16/2026']);
    expect(opener()).toHaveFocus();
  });

  it('turns typed dates around when they are backwards', async () => {
    const { onChange, start, end } = setup();
    await userEvent.type(start, '3/16/2026{Enter}');
    await userEvent.type(end, '3/12/2026{Enter}');
    expect(onChange).toHaveBeenLastCalledWith({ start: march(12), end: march(16) });
    expect(start).toHaveValue('03/12/2026');
  });

  it('refuses a typed range over a blocked day', async () => {
    const { end, start } = setup({ defaultValue: { start: march(12), end: null }, isDateBlocked: (date) => date.getDate() === 15 });
    await userEvent.type(end, '3/17/2026{Enter}');
    expect(end).toHaveAccessibleDescription("This date isn't available");
    expectErrorHint("This date isn't available");
    expect(start).not.toBeInvalid();
  });

  it('clears both, and takes a quick choice', async () => {
    const { onChange } = setup({
      clearable: true,
      defaultValue: { start: march(12), end: march(16) },
      quickChoices: [{ label: 'First week', value: { start: march(1), end: march(7) } }],
    });
    await userEvent.click(screen.getByRole('button', { name: 'Clear the date' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: null, end: null });
    await userEvent.click(opener());
    await userEvent.click(dayButton('First week'));
    expect(onChange).toHaveBeenLastCalledWith({ start: march(1), end: march(7) });
    expect(calendar()).toBeNull();
  });

  it('can be disabled, read-only or a skeleton', () => {
    const { rerender } = render(<DateRangePicker aria-label="A" disabled />);
    expect(screen.getAllByRole('textbox').every((field) => (field as HTMLInputElement).disabled)).toBe(true);
    rerender(<DateRangePicker aria-label="A" readOnly />);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<DateRangePicker aria-label="A" preloading />);
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('keeps handlers, id and ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    const onKeyDown = vi.fn();
    render(<DateRangePicker ref={ref} id="rental" aria-label="A" className="mine" onKeyDown={onKeyDown} />);
    expect(ref.current).toHaveClass('mine');
    expect(screen.getByRole('textbox', { name: 'Start date' })).toHaveAttribute('id', 'rental');
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'End date' }), { key: 'a' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('has no accessibility problems and renders on the server', async () => {
    const { container } = render(<DateRangePicker aria-label="A" clearable defaultValue={{ start: march(12), end: march(16) }} />);
    expect(await axe(container)).toHaveNoViolations();
    await userEvent.click(opener());
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(<DateRangePicker aria-label="A" />)).toContain('Start date');
  });
});

it.each([
  ['Datepicker', <Datepicker aria-label="A" value={march(4)} />, <Datepicker aria-label="A" defaultValue={march(9)} />],
  [
    'DateRangePicker',
    <DateRangePicker aria-label="A" value={{ start: march(4), end: march(5) }} />,
    <DateRangePicker aria-label="A" />,
  ],
])('empties a %s when the app takes its value away', (_, before, after) => {
  const { rerender } = render(before);
  rerender(after);
  document.querySelectorAll('input').forEach((input) => expect(input).toHaveValue(''));
});
