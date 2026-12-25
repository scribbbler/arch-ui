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
    expect(resolveStyle(bar, 'block-size')).toBe('var(--spacing-4)');
    /* The wrapper is a column, so any flexible basis would replace the height. */
    expect(bar.parentElement && resolveStyle(bar.parentElement, 'flex-direction')).toBe('column');
    expect(['none', '0 0 auto']).toContain(resolveStyle(bar, 'flex'));
  });
});
