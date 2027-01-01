import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { PhoneInput } from './PhoneInput';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['PhoneInput/PhoneInput.css']);
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

const setup = (props: Partial<React.ComponentProps<typeof PhoneInput>> = {}) => {
  const { container } = render(<PhoneInput {...props} />);
  return { root: container.firstElementChild as HTMLElement, field: screen.getByRole('textbox') };
};

describe('PhoneInput styles', () => {
  it('has a list with the edge of the other lists', async () => {
    const { container } = render(<PhoneInput aria-label="Phone" />);
    await userEvent.click(screen.getAllByRole('button')[0]);
    expect(resolveStyle(container.querySelector('.superui-phone-input__menu') as Element, 'border')).toBe(
      'var(--border-width-default) solid var(--color-border-floating)'
    );
  });

  it('has a thin outline in the color of its state', () => {
    expect(resolveStyle(setup({ error: true }).field, 'border-color')).toBe('var(--color-field-border-danger)');
  });

  it('gets the thick outline when clicked, in the color of its state', async () => {
    const { field } = setup({ positive: true, onChange: vi.fn() });
    await userEvent.click(field);
    expect(resolveStyle(field, 'outline-color')).toBe('var(--color-field-border-success)');
    field.removeAttribute('data-typing');
    expect(resolveStyle(field, 'outline')).toBe(ring);
  });

  it('gets the accent outline when clicked at rest', async () => {
    const { field } = setup({ onChange: vi.fn() });
    await userEvent.click(field);
    expect(resolveStyle(field, 'outline')).toBe(thick);
  });

  it('hides the outline when disabled, with an error too', () => {
    const { field } = setup({ disabled: true, error: true });
    expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-disabled)');
    expect(resolveStyle(field, 'color')).toBe('var(--color-field-text-disabled)');
  });

  it('keeps the status icon inside, with room for it', () => {
    const { root, field } = setup({ complete: true });
    const icon = root.querySelector('[class*="trailing-icon"]') as Element;
    expect(resolveStyle(root, 'position')).toBe('relative');
    expect(resolveStyle(icon, 'position')).toBe('absolute');
    expect(resolveStyle(icon, 'inset-inline-end')).toBe('var(--spacing-field-padding-x)');
    expect(resolveStyle(field, 'padding-inline-end')).toContain('var(--size-icon-medium)');
  });

  it('has the error outline round both parts, with a grey line between them', () => {
    const { field } = setup({ error: true });
    const code = screen.getByRole('button');
    expect(resolveStyle(code, 'border-color')).toBe('var(--color-field-border-danger)');
    expect(resolveStyle(code, 'border-inline-end')).toBe('none');
    expect(resolveStyle(field, 'border-inline-start-color')).toBe('var(--color-field-border)');
    expect(resolveStyle(field, 'border-start-start-radius')).toBe('0px');
  });

  it('swaps the parts in right-to-left pages, but keeps the number left to right', () => {
    const { container } = render(
      <div dir="rtl">
        <PhoneInput complete error />
      </div>
    );
    const field = container.querySelector('input') as HTMLElement;
    expect(resolveStyle(field, 'direction')).toBe('ltr');
    expect(resolveStyle(field, 'text-align')).toBe('end');
    /* The number starts on the left, so its end is next to the country code. */
    expect(resolveStyle(field, 'border-start-end-radius')).toBe('0px');
    expect(resolveStyle(field, 'border-inline-end-color')).toBe('var(--color-field-border)');
    expect(resolveStyle(field, 'padding-inline-start')).toContain('var(--size-icon-medium)');
    expect(screen.getByText('+1')).toHaveAttribute('dir', 'ltr');
  });

  it('shows the ring of the country code above the number', () => {
    setup();
    expect(resolveStyle(screen.getByRole('button'), 'z-index', ['focus-visible'])).toBe(
      'var(--z-semantic-raised)'
    );
  });

  it.each(themes)('has a visible outline in %s', (theme) => {
    expect(
      contrast('var(--color-field-border-typing)', ['var(--color-field-bg)'], theme)
    ).toBeGreaterThanOrEqual(3);
  });
});
