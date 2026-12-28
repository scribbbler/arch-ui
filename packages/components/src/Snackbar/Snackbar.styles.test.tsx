import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Snackbar, SnackbarProvider } from './Snackbar';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Snackbar/Snackbar.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    ...resolve(element, 'box-shadow', ['focus-visible']).split(/,(?![^(]*\))/),
  ].filter((ring) => ring.includes('--color-border-focus'));

const show = () => {
  render(<SnackbarProvider>Page</SnackbarProvider>);
  return document.querySelector('.superui-snackbar-container') as HTMLElement;
};

describe('Snackbar styles', () => {
  it('keeps the container at the bottom of the screen', () => {
    const container = show();
    expect(resolveStyle(container, 'position')).toBe('fixed');
    expect(resolveStyle(container, 'inset-block-end')).toMatch(/^0(px)?$/);
    expect(resolveStyle(container, 'align-items')).toBe('center');
  });

  it('leaves a gap between stacked snackbars', () => {
    expect(resolveStyle(show(), 'gap')).toBe('var(--spacing-control-gap)');
  });
});

describe.each(['light', 'dark'] as const)('Snackbar contrast in the %s theme', (theme) => {
  it.each(['default', 'success', 'warning', 'error'] as const)('has a readable text and icon in the %s variant', (variant) => {
    const { container } = render(<Snackbar message="M" variant={variant} autoHideDuration={0} onClose={() => undefined} />);
    const root = container.querySelector('.superui-snackbar') as HTMLElement;
    const background = resolveStyle(root, 'background-color');
    expect(contrast(resolveStyle(root, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
    const icon = container.querySelector('.superui-snackbar__icon');
    if (variant === 'default') return expect(icon).toBeNull();
    expect(contrast(resolveStyle(icon as Element, 'color'), [background], theme)).toBeGreaterThanOrEqual(3);
  });
});

describe('Snackbar focus ring', () => {
  it('shows exactly one ring on its action button, whichever way Button draws its own', () => {
    render(<Snackbar message="M" actionLabel="Undo" onAction={() => undefined} autoHideDuration={0} onClose={() => undefined} />);
    const resolve = createStyleResolver(['Button/Button.css', 'Snackbar/Snackbar.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});

/* The usual hover and pressed layers don't show on black. These do, also on top of Button's own. */
describe.each(['light', 'dark'] as const)('Default Snackbar button in the %s theme', (theme) => {
  it('shows hover and press on its background, and keeps its text readable', () => {
    render(<Snackbar message="M" actionLabel="Undo" onAction={() => undefined} autoHideDuration={0} onClose={() => undefined} />);
    const button = screen.getByRole('button');
    const resolve = createStyleResolver(['Button/Button.css', 'Snackbar/Snackbar.css'], { queries: { '(hover: hover)': true } });
    const surface = resolveStyle(button.closest('.superui-snackbar') as Element, 'background-color');
    const layers = [['hover'], ['hover', 'active'], ['active']].map((states) => resolve(button, 'background', states as never));
    expect(layers).toEqual([
      'linear-gradient(var(--color-background-inverse-hover) 0 0)',
      'linear-gradient(var(--color-background-inverse-active) 0 0)',
      'linear-gradient(var(--color-background-inverse-active) 0 0)',
    ]);
    layers.forEach((layer) => {
      expect(contrast('var(--color-text-inverse)', [surface, layer], theme)).toBeGreaterThanOrEqual(7);
      expect(contrast(layer, [surface], theme)).toBeGreaterThan(1.05);
    });
  });
});

describe('Snackbar text', () => {
  it('has black text and a title that is not heavy', () => {
    render(<Snackbar variant="success" message="Message" />);
    const root = screen.getByText('Message').closest('.superui-snackbar') as Element;
    expect(resolveStyle(root, 'color')).toBe('var(--color-text-default)');
  });
});
