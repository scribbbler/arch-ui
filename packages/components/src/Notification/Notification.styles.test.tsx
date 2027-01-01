import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Notification } from './Notification';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'Notification/Notification.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));

describe('Notification styles', () => {
  it('has a large area to press around a small close button', () => {
    render(<Notification title="T" closeable onClose={() => undefined} />);
    const close = screen.getByRole('button');
    expect(resolveStyle(close, 'block-size')).toBe('var(--size-icon-large)');
    expect(resolveStyle(close, 'overflow')).toBe('visible');
    /* No wider than the space around it, so it never covers a button or link beside it. */
    const area = 'min(var(--size-target-minimum), calc(100% + 2 * var(--spacing-component-medium)))';
    expect(resolveStyle(close, 'block-size', [], '::before')).toBe(area);
    expect(resolveStyle(close, 'inline-size', [], '::before')).toBe(area);
  });
});

describe.each(['light', 'dark'] as const)('Notification contrast in the %s theme', (theme) => {
  it.each(['info', 'success', 'warning', 'error'] as const)('has a readable text and icon in the %s variant', (variant) => {
    const { container } = render(<Notification title="T" variant={variant} />);
    const root = container.querySelector('.superui-notification') as HTMLElement;
    const background = resolveStyle(root, 'background-color');
    expect(contrast(resolveStyle(root, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
    const icon = container.querySelector('.superui-notification__icon');
    expect(contrast(resolveStyle(icon as Element, 'color'), [background], theme)).toBeGreaterThanOrEqual(3);
  });
});

describe('Notification focus ring', () => {
  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<Notification title="T" closeable onClose={() => undefined} />);
    const resolve = createStyleResolver(['Button/Button.css', 'Notification/Notification.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});

describe('Notification text', () => {
  it('has black text and a title that is not heavy', () => {
    render(<Notification variant="success" title="Title">Message</Notification>);
    const root = screen.getByText('Message').closest('.superui-notification') as Element;
    expect(resolveStyle(root, 'color')).toBe('var(--color-text-default)');
    expect(resolveStyle(screen.getByText('Title'), 'font-weight')).toBe('var(--typography-emphasis-medium)');
    expect(resolveStyle(screen.getByText('Message'), 'margin-block-start')).toBe('var(--spacing-component-xsmall)');
  });
});
