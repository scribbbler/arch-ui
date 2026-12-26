import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Grid } from './Grid';
import { GridItem } from './GridItem';

const resolveStyle = createStyleResolver(['Grid/Grid.css']);

describe('Grid — align', () => {
  it('lines up the row, and one cell', () => {
    render(
      <Grid align={{ base: 'start', large: 'center' }} data-testid="grid">
        <GridItem align="end">Last</GridItem>
        <GridItem>Plain</GridItem>
      </Grid>
    );
    const grid = screen.getByTestId('grid');
    expect(resolveStyle(grid, 'align-items')).toBe('var(--grid-align, stretch)');
    expect(grid.style.getPropertyValue('--grid-align')).toContain('var(--superui-at-large, center)');
    expect(resolveStyle(screen.getByText('Last'), 'align-self')).toBe('var(--grid-item-align, auto)');
    expect(screen.getByText('Last').style.getPropertyValue('--grid-item-align')).toBe('end');
    expect(screen.getByText('Plain')).not.toHaveClass('superui-grid-item--aligned');
  });
});

describe('Grid — wide content', () => {
  it('breaks long words and shrinks pictures, unless a class says otherwise', () => {
    render(
      <Grid data-testid="grid">
        <img src="a.png" alt="straight" />
        <div><img src="a.png" alt="sized" width={600} height={300} /></div>
      </Grid>
    );
    expect(resolveStyle(screen.getByTestId('grid'), 'overflow-wrap')).toBe('break-word');
    expect(resolveStyle(screen.getByAltText('straight'), 'max-inline-size')).toBe('100%');
    expect(resolveStyle(screen.getByAltText('straight'), 'block-size')).toBe('');
    expect(resolveStyle(screen.getByAltText('sized'), 'block-size')).toBe('auto');
  });
});
