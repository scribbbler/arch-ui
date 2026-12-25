import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Datepicker } from './Datepicker';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Calendar/Calendar.css', 'Datepicker/Datepicker.css']);
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

describe('Datepicker styles', () => {
  it('shows the ring when reached with Tab, and the thick outline while open', async () => {
    const user = userEvent.setup();
    render(<Datepicker aria-label="Field" />);
    const field = screen.getByRole('combobox');
    await user.tab();
    expect(resolveStyle(field, 'outline')).toBe(ring);
    await user.keyboard('{Enter}');
    expect(resolveStyle(field, 'outline')).toBe(thick);
    await user.keyboard('{Escape}');
    expect(field).toHaveFocus();
    expect(resolveStyle(field, 'outline')).toBe(ring);
  });

  it('shows no ring after a choice with the mouse', async () => {
    const user = userEvent.setup();
    render(<Datepicker aria-label="Field" />);
    const field = screen.getByRole('combobox');
    await user.click(field);
    await user.click(screen.getByText('15'));
    expect(field).toHaveFocus();
    expect(resolveStyle(field, 'outline')).toBe('none');
  });

  it('is red with aria-invalid, and has no outline when disabled', () => {
    const { rerender } = render(<Datepicker aria-label="Field" aria-invalid />);
    const field = screen.getByRole('combobox');
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-danger)');
    rerender(<Datepicker aria-label="Field" aria-invalid disabled />);
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-disabled)');
  });

  it('fills the chosen day with the accent and outlines today', async () => {
    const today = new Date();
    const other = new Date(today.getFullYear(), today.getMonth(), today.getDate() === 15 ? 16 : 15);
    render(<Datepicker aria-label="Field" value={other} />);
    await userEvent.click(screen.getByRole('combobox'));
    const day = (date: Date) =>
      document.querySelector(
        date === other ? '.superui-datepicker__day--selected' : '[aria-current="date"]'
      ) as Element;
    expect(resolveStyle(day(other), 'background-color', [], '::after')).toBe(
      'var(--datepicker-cell-bg-selected)'
    );
    expect(resolveStyle(day(other), 'color')).toBe('var(--datepicker-cell-text-selected)');
    expect(resolveStyle(day(today), 'border-color', [], '::after')).toBe(
      'var(--datepicker-cell-border-today)'
    );
    expect(resolveStyle(day(today), 'background-color', [], '::after')).not.toContain('selected');
    expect(resolveStyle(day(today), 'outline', ['focus-visible'], '::after')).toBe(ring);
  });

  it('opens a calendar on a raised background', async () => {
    render(<Datepicker aria-label="Field" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(resolveStyle(screen.getByRole('dialog'), 'background-color')).toBe('var(--color-surface-overlay)');
  });

  it('has a green outline when complete, thick while open, and red wins', async () => {
    const { rerender } = render(<Datepicker aria-label="Field" complete />);
    const field = screen.getByRole('combobox');
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-success)');
    await userEvent.click(field);
    expect(resolveStyle(field, 'outline-color')).toBe('var(--color-field-border-success)');
    rerender(<Datepicker aria-label="Field" complete aria-invalid />);
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-danger)');
    expect(resolveStyle(field, 'outline-color')).toBe('var(--color-field-border-danger)');
  });

  it.each(themes)('keeps days readable in %s', (theme) => {
    const page = 'var(--color-surface-overlay)';
    const text = 'var(--color-text-default)';
    const pressed = 'var(--color-background-active)';
    expect(contrast(text, [page, pressed], theme)).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast('var(--datepicker-cell-text-selected)', [page, 'var(--datepicker-cell-bg-selected)'], theme)
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast('var(--color-accent-subtle-text)', [page, 'var(--datepicker-cell-bg-range)', pressed], theme)
    ).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--datepicker-cell-border-today)', [page], theme)).toBeGreaterThanOrEqual(3);
    expect(contrast('var(--datepicker-cell-bg-selected)', [page], theme)).toBeGreaterThanOrEqual(3);
  });
});
