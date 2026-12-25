import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Timepicker } from './Timepicker';

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('Timepicker — smoke', () => {
  it('renders without crashing', () => {
    render(<Timepicker aria-label="Time" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('Timepicker — rendering', () => {
  it('renders an input element', () => {
    render(<Timepicker aria-label="Time" />);
    const input = screen.getByRole('textbox');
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
    expect(screen.getByRole('textbox')).toHaveValue('09:30 AM');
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
    await user.click(screen.getByRole('textbox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" disabled />);
    await user.click(screen.getByRole('textbox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

/* ─── Disabled ──────────────────────────────────────────────────────────────── */

describe('Timepicker — disabled', () => {
  it('disables the input', () => {
    render(<Timepicker aria-label="Time" disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });
});

/* ─── Accessibility ─────────────────────────────────────────────────────────── */

describe('Timepicker — a11y', () => {
  it('has aria-haspopup="listbox"', () => {
    render(<Timepicker aria-label="Time" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('has aria-expanded=false when closed', () => {
    render(<Timepicker aria-label="Time" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('has aria-expanded=true when open', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" />);
    await user.click(screen.getByRole('textbox'));
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-expanded', 'true');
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
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('closes with Escape and returns focus, and closes on Tab', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Time" />);
    await user.tab();
    await user.keyboard('{Enter}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
    await user.keyboard('{Enter}');
    /* A browser then moves on from the input. user.tab() can't, because it starts
       from the option, which is gone. */
    fireEvent.keyDown(screen.getByRole('option', { name: '12:00 AM' }), { key: 'Tab' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
