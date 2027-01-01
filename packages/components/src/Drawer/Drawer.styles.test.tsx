import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Drawer } from './Drawer';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Drawer/Drawer.css']);

describe('Drawer styles', () => {
  it.each(['start', 'end', 'top', 'bottom'] as const)('is visible when open at the %s', (position) => {
    render(<Drawer isOpen onClose={() => undefined} position={position} aria-label="Menu" />);
    const panel = screen.getByRole('dialog');
    expect(resolveStyle(panel, 'opacity')).not.toBe('0');
    expect(resolveStyle(panel, 'transform')).toBe('translate(0, 0)');
  });

  it('scrolls long content and sets its own text color', () => {
    render(<Drawer isOpen onClose={() => undefined} aria-label="Menu" />);
    const panel = screen.getByRole('dialog');
    expect(resolveStyle(panel, 'overflow-y')).toBe('auto');
    expect(resolveStyle(panel, 'color')).toBe('var(--color-text-default)');
  });

  it('leaves room for the focus ring of a full-width field', () => {
    render(<Drawer isOpen onClose={() => undefined} aria-label="Menu" />);
    const panel = screen.getByRole('dialog');
    expect(resolveStyle(panel, 'padding')).toBe('calc(var(--border-width-focus) + var(--spacing-focus-offset))');
    expect(resolveStyle(panel, 'box-sizing')).toBe('border-box');
  });

  it('draws its focus ring inside the panel, where the window edge cannot hide it', () => {
    render(<Drawer isOpen onClose={() => undefined} aria-label="Menu" />);
    expect(resolveStyle(screen.getByRole('dialog'), 'outline-offset', ['focus-visible'])).toBe(
      'calc(-1 * var(--border-width-focus))'
    );
  });
});

describe.each(['light', 'dark'] as const)('Drawer colors in the %s theme', (theme) => {
  it('has readable text and stands apart from a dark page', () => {
    render(<Drawer isOpen onClose={() => undefined} aria-label="Menu" />);
    const panel = screen.getByRole('dialog');
    const background = createStyleResolver(['Drawer/Drawer.css'])(panel, 'background-color');
    expect(background).toBe('var(--drawer-bg)');
    expect(contrast('var(--color-text-default)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-text-subtle)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    if (theme === 'dark') {
      expect(contrast(background, ['var(--color-background-default)'], theme)).toBeGreaterThan(1.2);
    }
  });
});

describe('Drawer corners', () => {
  const corners = ['start-start', 'start-end', 'end-start', 'end-end'] as const;
  it.each([
    ['end', ['start-start', 'end-start']],
    ['start', ['start-end', 'end-end']],
    ['top', ['end-start', 'end-end']],
    ['bottom', ['start-start', 'start-end']],
  ] as const)('are round only inside the window: %s', (position, round) => {
    render(<div data-testid="drawer" className={`superui-drawer superui-drawer--${position}`} />);
    const resolve = createStyleResolver(['Drawer/Drawer.css']);
    const found = corners.filter((corner) => resolve(screen.getByTestId('drawer'), `border-${corner}-radius`) !== '');
    expect(found).toEqual(round);
    expect(resolve(screen.getByTestId('drawer'), 'border-radius')).toBe('');
  });
});
