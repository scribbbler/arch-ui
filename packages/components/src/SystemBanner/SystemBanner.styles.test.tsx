import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { SystemBanner } from './SystemBanner';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'SystemBanner/SystemBanner.css']);

/** The focus rings an element shows, as an outline or as shadows. */
const getRings = (element: Element, resolve: typeof resolveStyle) =>
  [
    resolve(element, 'outline', ['focus-visible']),
    /* Two shadows, inside and outside the edge, look like one ring. */
    resolve(element, 'box-shadow', ['focus-visible']),
  ].filter((ring) => ring.includes('--color-border-focus'));

describe('SystemBanner styles', () => {
  it('gives the message the free space, whatever sits beside it', () => {
    render(<SystemBanner onClose={() => undefined}>Scheduled maintenance</SystemBanner>);
    expect(resolveStyle(screen.getByRole('status'), 'display')).toBe('flex');
    expect(resolveStyle(screen.getByText('Scheduled maintenance'), 'flex')).toMatch(/^1\b/);
  });

  it('has no fixed width, which would overflow with the margin', () => {
    render(<SystemBanner>Scheduled maintenance</SystemBanner>);
    expect(resolveStyle(screen.getByRole('status'), 'inline-size')).toBe('');
  });

  it('has space on every side of the message', () => {
    render(<SystemBanner>Scheduled maintenance</SystemBanner>);
    expect(resolveStyle(screen.getByText('Scheduled maintenance'), 'padding')).toBe(
      'var(--system-banner-padding-y) var(--system-banner-padding-x)'
    );
  });
});

describe('SystemBanner focus ring', () => {
  it('shows exactly one ring on its close button, whichever way Button draws its own', () => {
    render(<SystemBanner onClose={() => undefined}>Message</SystemBanner>);
    const resolve = createStyleResolver(['Button/Button.css', 'SystemBanner/SystemBanner.css']);
    expect(getRings(screen.getByRole('button'), resolve)).toHaveLength(1);
  });
});
