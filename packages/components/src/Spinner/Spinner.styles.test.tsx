import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Spinner, type SpinnerSize } from './Spinner';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Spinner/Spinner.css']);
const sizes: [SpinnerSize, string][] = [
  ['xs', '16'],
  ['sm', '24'],
  ['md', '28'],
  ['lg', '32'],
];

describe('Spinner styles', () => {
  it.each(sizes)('has a set size and ring width at size %s', (size, diameter) => {
    render(<Spinner size={size} />);
    const spinner = screen.getByRole('status');
    expect(resolveStyle(spinner, 'inline-size')).toBe(`var(--spacing-${diameter})`);
    expect(resolveStyle(spinner, 'block-size')).toBe(`var(--spacing-${diameter})`);
    expect(resolveStyle(spinner, 'border-width')).toMatch(/^var\(--spacing-\d+\)$/);
  });
});
