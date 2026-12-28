import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { TimezonePicker } from './TimezonePicker';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['TimezonePicker/TimezonePicker.css']);
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

describe('TimezonePicker styles', () => {
  it('has a list with the edge of the other lists', async () => {
    const { container } = render(<TimezonePicker aria-label="Field" />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(resolveStyle(container.querySelector('.superui-timezone-picker__dropdown') as Element, 'border')).toBe(
      'var(--border-width-default) solid var(--color-border-floating)'
    );
  });

  it('keeps the ring from Tab with its list open, until the first edit', async () => {
    const user = userEvent.setup();
    render(<TimezonePicker aria-label="Field" />);
    await user.tab();
    const field = screen.getByRole('combobox');
    expect(field).toHaveAttribute('aria-expanded', 'true');
    expect(resolveStyle(field, 'outline')).toBe(ring);
    await user.keyboard('{ArrowDown}');
    expect(resolveStyle(field, 'outline')).toBe(ring);
    await user.keyboard('b');
    expect(resolveStyle(field, 'outline')).toBe(thick);
  });

  it('has the thick outline when clicked, and the ring when Tab comes back to it', async () => {
    const user = userEvent.setup();
    render(<TimezonePicker aria-label="Field" />);
    const field = screen.getByRole('combobox');
    await user.click(field);
    expect(field).toHaveAttribute('aria-expanded', 'true');
    expect(resolveStyle(field, 'outline')).toBe(thick);
    await user.tab();
    await user.tab({ shift: true });
    expect(field).toHaveFocus();
    expect(resolveStyle(field, 'outline')).toBe(ring);
  });

  it('has a green outline when complete, thick while open, and red wins', async () => {
    const { rerender } = render(<TimezonePicker aria-label="Field" complete />);
    const field = screen.getByRole('combobox');
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-success)');
    await userEvent.click(field);
    expect(resolveStyle(field, 'outline-color')).toBe('var(--color-field-border-success)');
    rerender(<TimezonePicker aria-label="Field" complete aria-invalid />);
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-danger)');
    expect(resolveStyle(field, 'outline-color')).toBe('var(--color-field-border-danger)');
  });

  it.each(themes)('has readable options on a raised background in %s', async (theme) => {
    render(<TimezonePicker aria-label="Field" />);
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
