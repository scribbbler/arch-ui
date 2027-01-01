import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { ProgressBar } from './ProgressBar';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['ProgressBar/ProgressBar.css']);

describe('ProgressBar styles', () => {
  it('keeps its height when it shows a label', () => {
    render(<ProgressBar value={50} label="Upload" showLabel />);
    const bar = screen.getByRole('progressbar');
    expect(resolveStyle(bar, 'block-size')).toBe('var(--progress-bar-height)');
    /* The wrapper is a column, so any flexible basis would replace the height. */
    expect(bar.parentElement && resolveStyle(bar.parentElement, 'flex-direction')).toBe('column');
    expect(['none', '0 0 auto']).toContain(resolveStyle(bar, 'flex'));
  });

  it('fills from the side where reading starts', () => {
    render(<ProgressBar value={50} label="Upload" />);
    const bar = screen.getByRole('progressbar');
    const fill = bar.firstElementChild as Element;
    expect(resolveStyle(fill, 'transform')).toContain('-100% +');
    bar.dir = 'rtl';
    expect(resolveStyle(fill, 'transform')).toContain('100% -');
  });

  it('sweeps across the whole bar, at the pace of its token', () => {
    render(<ProgressBar indeterminate label="Upload" />);
    const fill = screen.getByRole('progressbar').firstElementChild as Element;
    expect(resolveStyle(fill, 'transform')).toBe('none');
    expect(resolveStyle(fill, 'animation')).toContain('var(--motion-semantic-duration-loop)');
  });

  it.each([50, 100])('shows its value in high contrast mode (%i%%)', (value) => {
    const resolve = createStyleResolver(['ProgressBar/ProgressBar.css'], {
      queries: { '(forced-colors: active)': true },
    });
    render(<ProgressBar value={value} label="Upload" />);
    const bar = screen.getByRole('progressbar');
    expect(resolve(bar, 'outline')).toBe('var(--border-width-default) solid currentColor');
    expect(resolve(bar.firstElementChild as Element, 'background-color')).toBe('currentcolor');
  });
});
