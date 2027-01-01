import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Spinner, type SpinnerSize } from './Spinner';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Spinner/Spinner.css']);
const sizes: [size: SpinnerSize, icon: string][] = [
  ['xsmall', 'small'],
  ['small', 'large'],
  ['medium', 'emphasis'],
  ['large', 'xlarge'],
];

describe('Spinner styles', () => {
  it.each(sizes)('has a set size and ring width at size %s', (size, diameter) => {
    render(<Spinner size={size} />);
    const spinner = screen.getByRole('status');
    expect(resolveStyle(spinner, 'inline-size')).toBe(`var(--size-icon-${diameter})`);
    expect(resolveStyle(spinner, 'block-size')).toBe(`var(--size-icon-${diameter})`);
    expect(resolveStyle(spinner, 'border-width')).toBe('var(--spinner-width)');
    // The ring is part of the size, not added around it.
    expect(resolveStyle(spinner, 'box-sizing')).toBe('border-box');
  });

  it('turns at the speed of its token', () => {
    render(<Spinner />);
    expect(resolveStyle(screen.getByRole('status'), 'animation')).toContain('var(--spinner-speed)');
  });
});
