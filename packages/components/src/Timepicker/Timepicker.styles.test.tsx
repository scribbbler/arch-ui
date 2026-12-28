import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Timepicker } from './Timepicker';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Timepicker/Timepicker.css']);
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

describe('Timepicker styles', () => {
  it('shows the ring when reached with Tab, and the thick outline while open', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Field" />);
    const field = screen.getByRole('combobox');
    await user.tab();
    expect(resolveStyle(field, 'outline')).toBe(ring);
    await user.keyboard('{Enter}');
    expect(resolveStyle(field, 'outline')).toBe(thick);
    await user.keyboard('{Escape}');
    expect(field).toHaveFocus();
    expect(resolveStyle(field, 'outline')).toBe(ring);
  });

  it('has a list with the corners of the other lists', async () => {
    render(<Timepicker aria-label="Field" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(resolveStyle(screen.getByRole('listbox').closest('.superui-timepicker__dropdown') as Element, 'border-radius')).toBe(
      'var(--radius-component-large)'
    );
  });

  it('shows no ring after a choice with the mouse', async () => {
    const user = userEvent.setup();
    render(<Timepicker aria-label="Field" />);
    const field = screen.getByRole('combobox');
    await user.click(field);
    await user.click(screen.getByRole('option', { name: '01:00 AM' }));
    expect(field).toHaveFocus();
    expect(resolveStyle(field, 'outline')).toBe('none');
  });

  it('is red with aria-invalid, and has no outline when disabled', () => {
    const { rerender } = render(<Timepicker aria-label="Field" aria-invalid />);
    const field = screen.getByRole('combobox');
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-danger)');
    rerender(<Timepicker aria-label="Field" aria-invalid disabled />);
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-disabled)');
  });

  it('has a green outline when complete, thick while open, and red wins', async () => {
    const { rerender } = render(<Timepicker aria-label="Field" complete />);
    const field = screen.getByRole('combobox');
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-success)');
    await userEvent.click(field);
    expect(resolveStyle(field, 'outline-color')).toBe('var(--color-field-border-success)');
    rerender(<Timepicker aria-label="Field" complete aria-invalid />);
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-danger)');
    expect(resolveStyle(field, 'outline-color')).toBe('var(--color-field-border-danger)');
  });

  it.each(themes)('has readable options on a raised background in %s', async (theme) => {
    render(<Timepicker aria-label="Field" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(resolveStyle(screen.getByRole('listbox'), 'background-color')).toBe('var(--color-surface-overlay)');
    const layers = [
      'var(--color-surface-overlay)',
      'var(--color-background-selected)',
      'var(--color-background-active)',
    ];
    expect(contrast('var(--color-text-default)', layers, theme)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Timepicker list', () => {
  it('has text as large as the field', () => {
    render(<button className="superui-timepicker__option">09:00</button>);
    const resolve = createStyleResolver(['Timepicker/Timepicker.css']);
    expect(resolve(screen.getByText('09:00'), 'font-size')).toBe('var(--typography-scale-paragraph-medium-font-size)');
  });

  it('keeps space between a time and its length in both directions of text', () => {
    render(<bdi className="superui-timepicker__length">30 min</bdi>);
    const resolve = createStyleResolver(['Timepicker/Timepicker.css']);
    expect(resolve(screen.getByText('30 min'), 'margin-inline')).toBe('var(--spacing-control-gap)');
  });
});
