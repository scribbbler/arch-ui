import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { SystemBanner } from './SystemBanner';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Button/Button.css', 'SystemBanner/SystemBanner.css']);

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
    expect(resolveStyle(screen.getByText('Scheduled maintenance'), 'padding')).toBe('var(--spacing-16)');
  });
});
