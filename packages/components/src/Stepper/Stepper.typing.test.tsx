import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Stepper, type StepperProps } from './Stepper';

function Copies({ start = 5, onChange, ...rest }: Partial<StepperProps> & { start?: number }) {
  const [value, setValue] = useState(start);
  return <Stepper aria-label="Copies" isEditable min={1} max={40} {...rest} value={value} onChange={(next) => { setValue(next); onChange?.(next); }} />;
}
const field = () => screen.getByRole('spinbutton', { name: 'Copies' });

describe('Stepper — typing', () => {
  it('takes a number on Enter or when people leave, not on every key', async () => {
    const onChange = vi.fn();
    render(<Copies onChange={onChange} />);
    await userEvent.click(field());
    await userEvent.keyboard('12');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([[12]]);
    await userEvent.clear(field());
    await userEvent.type(field(), '7');
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith(7);
    expect(field()).toHaveValue('7');
  });

  it.each([['99', 40, 'The highest is 40'], ['0', 1, 'The lowest is 1']])('turns %s into %i and says why', async (typed, result, message) => {
    render(<Copies />);
    await userEvent.click(field());
    await userEvent.keyboard(typed);
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    await userEvent.keyboard('{Enter}');
    expect(field()).toHaveAttribute('aria-valuenow', String(result));
    expect(field()).not.toHaveAttribute('aria-invalid');
    await waitFor(() => expect(document.body).toHaveTextContent(message));
  });

  it('keeps the old value for words, nothing and Escape', async () => {
    const onChange = vi.fn();
    render(<Copies onChange={onChange} />);
    for (const keys of ['many{Enter}', '{Backspace}{Enter}', '9{Escape}{Enter}']) {
      field().blur();
      await userEvent.click(field());
      await userEvent.keyboard(keys);
      expect(field()).toHaveValue('5');
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  it('reads a comma', async () => {
    render(<Copies step={0.5} />);
    await userEvent.click(field());
    await userEvent.keyboard('2,5{Enter}');
    expect(field()).toHaveAttribute('aria-valuenow', '2.5');
    expect(field()).toHaveAttribute('inputmode', 'decimal');
  });

  it('moves with the arrows, pages, Home and End, inside the limits', async () => {
    render(<Copies step={2} />);
    field().focus();
    const now = () => field().getAttribute('aria-valuenow');
    await userEvent.keyboard('{ArrowUp}'); expect(now()).toBe('7');
    await userEvent.keyboard('{ArrowDown}'); expect(now()).toBe('5');
    await userEvent.keyboard('{PageUp}'); expect(now()).toBe('25');
    await userEvent.keyboard('{PageDown}{PageDown}'); expect(now()).toBe('1');
    await userEvent.keyboard('{End}'); expect(now()).toBe('40');
    await userEvent.keyboard('{Home}'); expect(now()).toBe('1');
  });

  it('shows and says a written value, and the number while people type', async () => {
    render(<Copies formatValue={(n) => `${n} min`} />);
    expect(field()).toHaveValue('5 min');
    expect(field()).toHaveAttribute('aria-valuetext', '5 min');
    await userEvent.click(field());
    expect(field()).toHaveValue('5');
  });

  it('can be disabled', () => {
    render(<Copies disabled />);
    expect(field()).toBeDisabled();
  });
});

describe('Stepper — the rest', () => {
  it('writes the value without typing too', () => {
    render(<Stepper value={90} onChange={() => {}} formatValue={(n) => `${n} min`} />);
    expect(screen.getByText('90 min')).toHaveAttribute('aria-label', 'Current value: 90 min');
    expect(screen.queryByRole('spinbutton')).toBeNull();
    expect(screen.getByRole('group', { name: 'Stepper' })).toBeInTheDocument();
  });

  it('takes other words', () => {
    render(<Stepper value={1} onChange={() => {}} labels={{ group: 'Anzahl', increase: 'Mehr', decrease: 'Weniger' }} />);
    expect(screen.getByRole('group', { name: 'Anzahl' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mehr' })).toBeInTheDocument();
  });

  it('passes axe, and renders on a server', async () => {
    const { container } = render(<Copies />);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(<Copies />)).toContain('role="spinbutton"');
  });
});

it('leaves out a number that is too long for a computer', async () => {
  const onChange = vi.fn();
  render(<Stepper isEditable defaultValue={2} onChange={onChange} />);
  const field = screen.getByRole('spinbutton');
  await userEvent.click(field);
  await userEvent.clear(field);
  await userEvent.type(field, '1e999');
  expect(field).toBeInvalid();
  await userEvent.tab();
  expect(field).toHaveValue('2');
  expect(onChange).not.toHaveBeenCalled();
});
