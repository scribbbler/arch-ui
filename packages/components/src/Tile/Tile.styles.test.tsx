import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { Tile } from './Tile';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Tile/Tile.css']);
const themes: Theme[] = ['light', 'dark'];

describe('Tile styles', () => {
  it('has a background and a border at rest', () => {
    render(<Tile>Team plan</Tile>);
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

  it.each([['of its own', <Tile key="a">Team</Tile>], ['as a label', <Tile key="b" label="Team" />]])('breaks a very long word %s', (_, tile) => {
    render(tile);
    const text = screen.getByText('Team');
    expect(resolveStyle(screen.getByRole('button'), 'overflow-wrap')).toBe('anywhere');
    /* Nothing in between puts it back. */
    for (let item = text; !item.matches('.superui-tile'); item = item.parentElement as HTMLElement) {
      expect(resolveStyle(item, 'overflow-wrap')).toBe('');
    }
  });

  it.each(themes)('has a clear selected border in the %s theme', (theme) => {
    render(<Tile selected>Team plan</Tile>);
    const border = resolveStyle(screen.getByRole('button'), 'box-shadow').match(/var\(--(?!border)[\w-]+\)/)?.[0] ?? '';
    expect(contrast(border, ['var(--tile-bg-selected)'], theme)).toBeGreaterThanOrEqual(3);
  });

  it.each(themes)('has readable text when selected in the %s theme', (theme) => {
    render(<Tile selected>Team plan</Tile>);
    const tile = screen.getByRole('button');
    const colors = [resolveStyle(tile, 'background-color')];
    expect(contrast(resolveStyle(tile, 'color'), colors, theme)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Tile fills', () => {
  it('stays light when chosen, because the outline shows that', () => {
    render(<><Tile selected>Chosen</Tile><Tile onClick={() => undefined}>Action</Tile></>);
    const tile = (name: string) => screen.getByText(name).closest('.superui-tile') as Element;
    expect(resolveStyle(tile('Chosen'), 'background-color')).toBe('var(--tile-bg-selected)');
    expect(readSource('../../tokens/build/css/tokens.css')).toMatch(/--tile-bg-selected: var\(--color-surface-raised\)/);
    expect(resolveStyle(tile('Action'), 'background-color')).toBe('var(--color-background-subtle)');
  });
});
