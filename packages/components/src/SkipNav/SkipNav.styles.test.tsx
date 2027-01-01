import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { SkipNav } from './SkipNav';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['SkipNav/SkipNav.css']);

describe('SkipNav styles', () => {
  it('stays hidden until it has focus', () => {
    render(<SkipNav />);
    const link = screen.getByRole('link');
    expect(resolveStyle(link, 'width')).toBe('1px');
    expect(resolveStyle(link, 'width', ['focus-visible'])).toBe('auto');
    expect(resolveStyle(link, 'z-index', ['focus-visible'])).toBe('var(--skip-nav-layer)');
  });

  it.each<Theme>(['light', 'dark'])('is readable in the %s theme', (theme) => {
    render(<SkipNav />);
    const link = screen.getByRole('link');
    const background = resolveStyle(link, 'background');
    expect(contrast(resolveStyle(link, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
  });
});
