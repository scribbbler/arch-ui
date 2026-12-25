import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Drawer } from './Drawer';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Drawer/Drawer.css']);

describe('Drawer styles', () => {
  it.each(['start', 'end', 'top', 'bottom'] as const)('is visible when open at the %s', (position) => {
    render(<Drawer isOpen onClose={() => undefined} position={position} aria-label="Menu" />);
    const panel = screen.getByRole('dialog');
    expect(resolveStyle(panel, 'opacity')).toBe('1');
    expect(resolveStyle(panel, 'transform')).toBe('translate(0, 0)');
  });

  it('scrolls long content and sets its own text color', () => {
    render(<Drawer isOpen onClose={() => undefined} aria-label="Menu" />);
    const panel = screen.getByRole('dialog');
    expect(resolveStyle(panel, 'overflow-y')).toBe('auto');
    expect(resolveStyle(panel, 'color')).toBe('var(--color-text-default)');
  });

  it('draws its focus ring inside the panel, where the window edge cannot hide it', () => {
    render(<Drawer isOpen onClose={() => undefined} aria-label="Menu" />);
    expect(resolveStyle(screen.getByRole('dialog'), 'outline-offset', ['focus-visible'])).toBe(
      'calc(-1 * var(--border-width-medium))'
    );
  });
});
