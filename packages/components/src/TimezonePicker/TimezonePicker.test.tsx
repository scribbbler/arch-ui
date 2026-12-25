import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimezonePicker } from './TimezonePicker';

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('TimezonePicker — smoke', () => {
  it('renders without crashing', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('TimezonePicker — rendering', () => {
  it('renders an input element', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox').tagName).toBe('INPUT');
  });

  it('shows the default placeholder when no value', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByPlaceholderText('Search timezone...')).toBeInTheDocument();
  });

  it('shows the selected timezone label when a value is set', () => {
    render(<TimezonePicker aria-label="Timezone" value="America/New_York" />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveValue('Eastern Time (US) (UTC-05:00)');
  });

  it('applies a custom className', () => {
    const { container } = render(<TimezonePicker aria-label="Timezone" className="my-tz" />);
    expect(container.querySelector('.superui-timezone-picker')).toHaveClass('my-tz');
  });
});

/* ─── Disabled ──────────────────────────────────────────────────────────────── */

describe('TimezonePicker — disabled', () => {
  it('disables the input', () => {
    render(<TimezonePicker aria-label="Timezone" disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('does not open on focus when disabled', async () => {
    const user = userEvent.setup();
    render(<TimezonePicker aria-label="Timezone" disabled />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

/* ─── Accessibility ─────────────────────────────────────────────────────────── */

describe('TimezonePicker — a11y', () => {
  it('has role="combobox"', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('has aria-haspopup="listbox"', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('has aria-expanded=false when closed', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('has aria-autocomplete="list"', () => {
    render(<TimezonePicker aria-label="Timezone" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-autocomplete', 'list');
  });
});

/* ─── Size classes ──────────────────────────────────────────────────────────── */

describe('TimezonePicker — sizes', () => {
  const sizes = ['compact', 'default', 'large'] as const;

  sizes.forEach((size) => {
    it(`applies the "${size}" size class`, () => {
      const { container } = render(<TimezonePicker aria-label="Timezone" size={size} />);
      expect(container.querySelector('.superui-timezone-picker')).toHaveClass(
        `superui-timezone-picker--${size}`,
      );
    });
  });
});

/* ─── Keyboard ───────────────────────────────────────────────────────────────── */

describe('TimezonePicker — keyboard', () => {
  const getActiveOption = () => {
    const id = screen.getByRole('combobox').getAttribute('aria-activedescendant');
    return id ? document.getElementById(id) : null;
  };

  it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])(
    'opens again with "%s" on the chosen option',
    async (key) => {
      const user = userEvent.setup();
      render(<TimezonePicker aria-label="Timezone" value="America/New_York" />);
      await user.tab();
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      await user.keyboard(key);
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(getActiveOption()).toHaveTextContent('Eastern Time (US)');
    }
  );

  it('filters, moves, and chooses while focus stays in the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimezonePicker aria-label="Timezone" onChange={onChange} />);
    await user.tab();
    await user.keyboard('(US){ArrowDown}{ArrowDown}');
    expect(getActiveOption()).toHaveTextContent('Mountain Time (US)');
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('America/Denver');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('searches for only the typed text after the list has closed', async () => {
    const user = userEvent.setup();
    render(<TimezonePicker aria-label="Timezone" value="America/New_York" />);
    await user.tab();
    await user.keyboard('{Escape}hawaii');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('closes when Tab moves focus on', async () => {
    const user = userEvent.setup();
    render(
      <>
        <TimezonePicker aria-label="Timezone" />
        <button type="button">Next field</button>
      </>
    );
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Next field' })).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
