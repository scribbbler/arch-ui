import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { SnackbarProvider } from './Snackbar';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Snackbar/Snackbar.css']);

describe('Snackbar styles', () => {
  it('keeps the container at the bottom of the screen', () => {
    render(<SnackbarProvider>Page</SnackbarProvider>);
    const container = screen.getByLabelText('Notifications');
    expect(resolveStyle(container, 'position')).toBe('fixed');
    expect(resolveStyle(container, 'inset-block-end')).toMatch(/^0(px)?$/);
    expect(resolveStyle(container, 'align-items')).toBe('center');
  });

  it('leaves a gap between stacked snackbars', () => {
    render(<SnackbarProvider>Page</SnackbarProvider>);
    expect(resolveStyle(screen.getByLabelText('Notifications'), 'gap')).toBe('var(--spacing-8)');
  });
});
