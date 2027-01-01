import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Rating } from './Rating';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Rating/Rating.css']);
const themes: Theme[] = ['light', 'dark'];

describe('Rating styles', () => {
  it.each(themes)('makes filled stars stand out from empty ones in the %s theme', (theme) => {
    render(<Rating aria-label="Rating" value={1} count={2} />);
    const [filled, empty] = screen.getAllByRole('radio').map((star) => resolveStyle(star, 'color'));
    expect(contrast(filled, [], theme)).toBeGreaterThan(contrast(empty, [], theme));
    expect(contrast(filled, [empty], theme)).toBeGreaterThanOrEqual(3);
  });

  it('fills half stars with the same color as full ones', () => {
    render(<Rating aria-label="Rating" value={1.5} count={2} readOnly />);
    const [full, half] = screen.getAllByRole('radio');
    const overlay = half.querySelector('.superui-rating__star-half-overlay');
    expect(overlay && resolveStyle(overlay, 'color')).toBe(resolveStyle(full, 'color'));
  });

  it.each(themes)('keeps empty stars visible on the page in the %s theme', (theme) => {
    render(<Rating aria-label="Rating" value={1} count={2} />);
    const empty = resolveStyle(screen.getAllByRole('radio')[1], 'color');
    expect(contrast(empty, ['var(--color-background-default)'], theme)).toBeGreaterThanOrEqual(3);
  });
});

describe('Rating spacing', () => {
  it('keeps small stars together, and nothing after the last', () => {
    render(<Rating size="small" value={3} onChange={() => undefined} />);
    const stars = [...document.querySelectorAll('.superui-rating__star')];
    const resolve = createStyleResolver(['Rating/Rating.css']);
    expect(resolve(stars[0], 'margin-inline-end')).toBe('var(--spacing-component-xsmall)');
    expect(resolve(stars[stars.length - 1], 'margin-inline-end')).toMatch(/^0(px)?$/);
  });
});
