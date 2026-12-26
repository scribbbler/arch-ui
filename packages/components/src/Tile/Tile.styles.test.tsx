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
    expect(resolveStyle(tile, 'background-color')).toBe('var(--color-surface-raised)');
    expect(resolveStyle(tile, 'box-shadow')).toContain('var(--tile-border)');
  });

  it('changes its background on hover, but not when disabled', () => {
    render(
      <>
        <Tile>Open</Tile>
        <Tile disabled>Full</Tile>
      </>
    );
    const [open, full] = screen.getAllByRole('button');
    expect(resolveStyle(open, 'background-image', ['hover'])).toContain('var(--color-background-hover)');
    expect(resolveStyle(open, 'background-image', ['hover', 'active'])).toContain('var(--color-background-active)');
    expect(resolveStyle(full, 'background-image', ['hover', 'active'])).toBe('');
  });

  it.each([['of its own', <Tile key="a">Kiln</Tile>], ['as a label', <Tile key="b" label="Kiln" />]])('breaks a very long word %s', (_, tile) => {
    render(tile);
    const text = screen.getByText('Kiln');
    expect(resolveStyle(screen.getByRole('button'), 'overflow-wrap')).toBe('anywhere');
    /* Nothing in between puts it back. */
    for (let item = text; !item.matches('.superui-tile'); item = item.parentElement as HTMLElement) {
      expect(resolveStyle(item, 'overflow-wrap')).toBe('');
    }
  });

  it.each(themes)('has a clear selected border in the %s theme', (theme) => {
    render(<Tile selected>Wheel throwing</Tile>);
    const border = resolveStyle(screen.getByRole('button'), 'box-shadow').match(/var\(--(?!border)[\w-]+\)/)?.[0] ?? '';
    expect(contrast(border, ['var(--tile-bg-selected)'], theme)).toBeGreaterThanOrEqual(3);
  });

  it.each(themes)('has readable text when selected in the %s theme', (theme) => {
    render(<Tile selected>Wheel throwing</Tile>);
    const tile = screen.getByRole('button');
    const colors = [resolveStyle(tile, 'background-color')];
    expect(contrast(resolveStyle(tile, 'color'), colors, theme)).toBeGreaterThanOrEqual(4.5);
  });
});
