import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { BottomNavigation } from './BottomNavigation';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['BottomNavigation/BottomNavigation.css']);

const items = [
  { key: 'home', label: 'Home', icon: null },
  { key: 'search', label: 'Search', icon: null },
];

describe('BottomNavigation styles', () => {
  it('lays the items out in a row of equal columns', () => {
    render(<BottomNavigation items={items} activeKey="home" />);
    const list = screen.getByRole('button', { name: 'Home' }).parentElement as HTMLElement;
    expect(list.children).toHaveLength(items.length);
    expect(resolveStyle(list, 'display')).toBe('grid');
    expect(resolveStyle(list, 'grid-auto-flow')).toBe('column');
    expect(resolveStyle(list, 'grid-auto-columns')).toBe('1fr');
  });

  it('gives the active item its own color', () => {
    render(<BottomNavigation items={items} activeKey="home" />);
    const home = screen.getByRole('button', { name: 'Home' });
    const search = screen.getByRole('button', { name: 'Search' });
    expect(resolveStyle(home, 'color')).toBe('var(--bottom-navigation-text-current)');
    expect(resolveStyle(home, 'color', ['hover'])).toBe('var(--bottom-navigation-text-current)');
    expect(resolveStyle(search, 'color')).toBe('var(--bottom-navigation-text)');
    expect(resolveStyle(search, 'color', ['hover'])).toBe('var(--color-text-default)');
  });
});

describe('BottomNavigation line', () => {
  it('is thin', () => {
    const { container } = render(<div className="superui-bottom-navigation__list" />);
    expect(resolveStyle(container.firstElementChild as Element, 'border-block-start')).toContain('var(--border-width-divider)');
  });
});
