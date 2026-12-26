import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { Timepicker } from './Timepicker';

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

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('Timepicker — smoke', () => {
  it('renders without crashing', () => {
    render(<Timepicker aria-label="Time" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('Timepicker — rendering', () => {
  it('renders an input element', () => {
    render(<Timepicker aria-label="Time" />);
    const input = screen.getByRole('combobox');
    expect(input.tagName).toBe('INPUT');
  });

  it('shows the placeholder text', () => {
    render(<Timepicker aria-label="Time" placeholder="Pick a time" />);
    expect(screen.getByPlaceholderText('Pick a time')).toBeInTheDocument();
  });

  it('shows default placeholder when none provided', () => {
    render(<Timepicker aria-label="Time" />);
    expect(screen.getByPlaceholderText('Select time')).toBeInTheDocument();
  });

  it('displays the current value', () => {
    render(<Timepicker aria-label="Time" value="09:30 AM" />);
    expect(screen.getByRole('combobox')).toHaveValue('09:30 AM');
  });

  it('applies a custom className', () => {
    const { container } = render(<Timepicker aria-label="Time" className="my-picker" />);
    expect(container.querySelector('.superui-timepicker')).toHaveClass('my-picker');
  });
});

/* ─── Dropdown ──────────────────────────────────────────────────────────────── */

describe('Timepicker — dropdown', () => {
  it('opens the dropdown on click', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" disabled />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

/* ─── Disabled ──────────────────────────────────────────────────────────────── */

describe('Timepicker — disabled', () => {
  it('disables the input', () => {
    render(<Timepicker aria-label="Time" disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });
});

/* ─── Accessibility ─────────────────────────────────────────────────────────── */

describe('Timepicker — a11y', () => {
  it('has aria-haspopup="listbox"', () => {
    render(<Timepicker aria-label="Time" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('has aria-expanded=false when closed', () => {
    render(<Timepicker aria-label="Time" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('has aria-expanded=true when open', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
  });
});

/* ─── Size classes ──────────────────────────────────────────────────────────── */

describe('Timepicker — sizes', () => {
  const sizes = ['compact', 'default', 'large'] as const;

  sizes.forEach((size) => {
    it(`applies the "${size}" size class`, () => {
      const { container } = render(<Timepicker aria-label="Time" size={size} />);
      expect(container.querySelector('.superui-timepicker')).toHaveClass(`superui-timepicker--${size}`);
    });
  });
});

/* ─── Keyboard ───────────────────────────────────────────────────────────────── */

describe('Timepicker — keyboard', () => {
  it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])(
    'opens with "%s" and focuses the chosen time',
    async (key) => {
      const user = userEvent.setup();
      render(<Timepicker aria-label="Time" value="09:30 AM" />);
      await user.tab();
      await user.keyboard(key);
      expect(screen.getByRole('option', { name: '09:30 AM' })).toHaveFocus();
    }
  );

  it('moves through the times and stops at the ends', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" />);
    await user.tab();
    await user.keyboard('{Enter}{ArrowUp}');
    expect(screen.getByRole('option', { name: '12:00 AM' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: '12:30 AM' })).toHaveFocus();
    await user.keyboard('{End}{ArrowDown}');
    expect(screen.getByRole('option', { name: '11:30 PM' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('option', { name: '12:00 AM' })).toHaveFocus();
  });

  it('chooses with Enter, closes, and returns focus to the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Timepicker aria-label="Time" onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('12:30 AM');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('closes with Escape and returns focus, and closes on Tab', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" />);
    await user.tab();
    await user.keyboard('{Enter}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.keyboard('{Enter}');
    /* A browser then moves on from the input. user.tab() can't, because it starts
       from the option, which is gone. */
    fireEvent.keyDown(screen.getByRole('option', { name: '12:00 AM' }), { key: 'Tab' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });
});

/* ─── Limits, typing and other ways to choose ───────────────────────────────── */

describe('Timepicker — limits, typing and other ways to choose', () => {
  const getTimes = () => screen.getAllByRole('option').map((option) => option.textContent);

  it('lists only the times between the limits', async () => {
    render(<Timepicker aria-label="Time" minTime="09:15" maxTime="11:00" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(getTimes()).toEqual(['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM']);
  });

  it('shows how long it takes until each end time', async () => {
    render(<Timepicker aria-label="End" startTime="10:00 PM" labels={{ length: (hours, minutes) => ` (${hours}:${minutes})` }} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(getTimes()).toEqual(['10:30 PM (0:30)', '11:00 PM (1:0)', '11:30 PM (1:30)']);
  });

  it('names the list with your own words', async () => {
    render(<Timepicker aria-label="Heure" labels={{ options: 'Choix des heures' }} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox', { name: 'Choix des heures' })).toBeInTheDocument();
  });

  it('reads a typed time, also one between the steps', async () => {
    const onChange = vi.fn();
    render(<Timepicker aria-label="Time" allowTyping onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), '9.10 pm{Enter}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange.mock.calls).toEqual([['09:10 PM']]);
  });

  it.each([
    ['soon', 'Write a time like 09:00 AM'],
    ['8', 'Choose 09:00 AM or later'],
    ['18:00', 'Choose 05:30 PM or earlier'],
  ])('explains what is wrong with %s', async (text, message) => {
    const onChange = vi.fn();
    render(<Timepicker aria-label="Time" allowTyping minTime="09:00" maxTime="17:30" onChange={onChange} />);
    const field = screen.getByRole('textbox');
    await userEvent.type(field, `${text}{Enter}`);
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription(message);
    expectErrorHint(message);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('opens the list from its button, near a typed time', async () => {
    render(<Timepicker aria-label="Time" allowTyping value="09:10 PM" />);
    await userEvent.click(screen.getByRole('button', { name: 'Open the list of times' }));
    expect(screen.getByRole('option', { name: '09:30 PM' })).toHaveFocus();
  });

  it('can be cleared, but not when it is read-only', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Timepicker aria-label="Time" clearable value="09:30 AM" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear the time' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole('combobox')).toHaveFocus();
    rerender(<Timepicker aria-label="Time" clearable readOnly value="09:30 AM" />);
    expect(screen.queryByRole('button')).toBeNull();
    await userEvent.click(screen.getByRole('textbox'));
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('can use the time control of the device', () => {
    const onChange = vi.fn();
    render(<Timepicker aria-label="Time" deviceControl minTime="09:00" value="02:30 PM" onChange={onChange} />);
    const field = screen.getByLabelText('Time');
    expect(field).toHaveAttribute('type', 'time');
    expect(field).toHaveAttribute('min', '09:00');
    expect(field).toHaveValue('14:30');
    fireEvent.change(field, { target: { value: '16:00' } });
    expect(onChange).toHaveBeenCalledWith('04:00 PM');
  });
});
