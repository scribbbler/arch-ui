import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { PaymentCard } from './PaymentCard';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['PaymentCard/PaymentCard.css']);
const themes: Theme[] = ['light', 'dark'];
const ring = 'var(--border-width-focus) solid var(--color-border-focus)';
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

const setup = (props: Partial<React.ComponentProps<typeof PaymentCard>> = {}) => {
  const { container } = render(<PaymentCard {...props} />);
  return { root: container.firstElementChild as HTMLElement, field: screen.getByRole('textbox') };
};

describe('PaymentCard styles', () => {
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

  it('shows a card until the brand is known, with the same room for the number', () => {
    const { container, rerender } = render(<PaymentCard value="" />);
    const field = container.querySelector('input') as HTMLElement;
    const room = resolveStyle(field, 'padding-inline-start');
    expect(container.querySelector('.superui-payment-card__indicator svg')).toBeInTheDocument();
    rerender(<PaymentCard value="4" />);
    expect(container.querySelector('.superui-payment-card__indicator svg')).not.toBeInTheDocument();
    expect(resolveStyle(field, 'padding-inline-start')).toBe(room);
  });

  it('keeps the number left to right in right-to-left pages, with room for the brand', () => {
    const { container } = render(
      <div dir="rtl">
        <PaymentCard value="4111111111111234" complete />
      </div>
    );
    const field = container.querySelector('input') as HTMLElement;
    expect(field).toHaveValue('4111 1111 1111 1234');
    expect(resolveStyle(field, 'direction')).toBe('ltr');
    expect(resolveStyle(field, 'text-align')).toBe('end');
    expect(resolveStyle(field, 'padding-inline-end')).toContain('var(--superui-payment-card-brand-room)');
    expect(resolveStyle(field, 'padding-inline-start')).toContain('var(--size-icon-medium)');
  });

  it('has more room for a long name, and in the large size', () => {
    const room = (props: Partial<React.ComponentProps<typeof PaymentCard>>) => {
      const { container, unmount } = render(<PaymentCard {...props} />);
      const found = resolveStyle(container.firstElementChild as Element, '--superui-payment-card-brand-room');
      unmount();
      return found;
    };
    expect(room({ value: '4' })).toContain('var(--size-slot-small)');
    expect(room({ value: '4', size: 'large' })).toContain('var(--size-slot-large)');
    expect(room({ value: '62' })).toContain('var(--size-slot-xlarge)');
    expect(room({ value: '62', size: 'large' })).toContain('var(--size-slot-xxlarge)');
  });

  it('keeps the brand away from the edge', () => {
    const { root } = setup({ value: '4111' });
    const brand = screen.getByText('Visa', { ignore: '.superui-visually-hidden' });
    expect(root).toContainElement(brand);
    expect(resolveStyle(brand, 'inset-inline-start')).toBe('var(--spacing-field-padding-x)');
  });

  it.each(themes)('has a visible outline in %s', (theme) => {
    expect(
      contrast('var(--color-field-border-typing)', ['var(--color-field-bg)'], theme)
    ).toBeGreaterThanOrEqual(3);
  });
});

it('has a cross as large as the other icons in a field', () => {
  const resolve = createStyleResolver(['PaymentCard/PaymentCard.css', 'Button/Button.css']);
  const { container } = render(<PaymentCard aria-label="Card" clearable defaultValue="4242" />);
  expect(resolve(container.querySelector('.superui-payment-card__clear svg') as Element, 'inline-size')).toBe('var(--size-icon-medium)');
});
