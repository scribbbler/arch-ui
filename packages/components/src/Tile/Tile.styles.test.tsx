import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Tile } from './Tile';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Tile/Tile.css']);
const themes: Theme[] = ['light', 'dark'];

describe('Tile styles', () => {
  it('has a background and a border at rest', () => {
    render(<Tile>Wheel throwing</Tile>);
    const tile = screen.getByRole('button');
    expect(resolveStyle(tile, 'background-color')).toBe('var(--color-background-default)');
    expect(resolveStyle(tile, 'box-shadow')).toContain('var(--color-border-default)');
  });

  it('changes its background on hover, but not when disabled', () => {
    render(
      <>
        <Tile>Open</Tile>
        <Tile disabled>Full</Tile>
      </>
    );
    const [open, full] = screen.getAllByRole('button');
    expect(resolveStyle(open, 'background-color', ['hover'])).toBe('var(--color-background-subtle)');
    expect(resolveStyle(full, 'background-color', ['hover'])).toBe('var(--color-background-default)');
  });

  it.each(themes)('has a clear selected border in the %s theme', (theme) => {
    render(<Tile selected>Wheel throwing</Tile>);
    const border = resolveStyle(screen.getByRole('button'), 'box-shadow').match(/var\(--color-[\w-]+\)/)?.[0] ?? '';
    expect(contrast(border, [], theme)).toBeGreaterThanOrEqual(3);
  });
});
