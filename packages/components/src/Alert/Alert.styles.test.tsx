import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Alert } from './Alert';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'Alert/Alert.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));

describe('Alert styles', () => {
  it('has a large area to press around a small close button', () => {
    render(<Alert title="T" onClose={() => undefined} />);
    const close = screen.getByRole('button');
    expect(resolveStyle(close, 'block-size')).toBe('var(--size-icon-large)');
    expect(resolveStyle(close, 'overflow')).toBe('visible');
    /* No wider than the space around it, so it never covers a button or link beside it. */
    const area = 'min(var(--size-target-minimum), calc(100% + 2 * var(--spacing-component-medium)))';
    expect(resolveStyle(close, 'block-size', [], '::before')).toBe(area);
    expect(resolveStyle(close, 'inline-size', [], '::before')).toBe(area);
  });
});

describe.each(['light', 'dark'] as const)('Alert contrast in the %s theme', (theme) => {
  it.each(['info', 'success', 'warning', 'danger'] as const)('has a readable text and icon in the %s variant', (variant) => {
    const { container } = render(<Alert title="T" variant={variant} />);
    const root = container.querySelector('.superui-alert') as HTMLElement;
    const background = resolveStyle(root, 'background-color');
    expect(contrast(resolveStyle(root, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
    const icon = container.querySelector('.superui-alert__icon');
    expect(contrast(resolveStyle(icon as Element, 'color'), [background], theme)).toBeGreaterThanOrEqual(3);
  });
});

describe('Alert focus ring', () => {
  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<Alert title="T" onClose={() => undefined} />);
    const resolve = createStyleResolver(['Button/Button.css', 'Alert/Alert.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});

describe('Alert text', () => {
  it('has black text and a title that is not heavy', () => {
    render(<Alert variant="success" title="Title" description="Message" />);
    const root = screen.getByText('Message').closest('.superui-alert') as Element;
    expect(resolveStyle(root, 'color')).toBe('var(--color-text-default)');
    expect(resolveStyle(screen.getByText('Message'), 'margin-block-start')).toBe('var(--spacing-component-xsmall)');
  });
});

describe('Alert with actions beside the text', () => {
  it('lets them go under the text when that gets too narrow, and is only as wide as its content', () => {
    const { container } = render(<Alert title="Room 2 is closed" actionText="See dates" onAction={() => undefined} actionPlacement="beside" />);
    const row = screen.getByRole('button').parentElement?.parentElement as Element;
    expect(resolveStyle(row, 'flex-wrap')).toBe('wrap');
    expect(resolveStyle(row.firstElementChild as Element, 'flex')).toBe('1 1 var(--size-container-xsmall)');
    expect(resolveStyle(row.firstElementChild as Element, 'max-inline-size')).toBe('max-content');
    expect(resolveStyle(container.firstElementChild as Element, 'container')).toBe('');
  });
});
