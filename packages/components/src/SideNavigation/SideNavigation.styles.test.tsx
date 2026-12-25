import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { SideNavigation } from './SideNavigation';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['SideNavigation/SideNavigation.css']);

const items = [
  { itemId: 'home', title: 'Home' },
  { itemId: 'reports', title: 'Reports' },
];

describe('SideNavigation styles', () => {
  it('keeps the look of the current item on hover', () => {
    render(<SideNavigation items={items} activeItemId="home" />);
    const home = screen.getByRole('button', { name: 'Home' });
    expect(resolveStyle(home, 'background-color', ['hover'])).toBe('var(--side-navigation-bg-current)');
    expect(resolveStyle(home, 'border-inline-start-color')).toBe('var(--side-navigation-indicator)');
    expect(
      resolveStyle(screen.getByRole('button', { name: 'Reports' }), 'background-color', ['hover'])
    ).toBe('var(--color-background-hover)');
  });

  it.each<Theme>(['light', 'dark'])('has readable items in the %s theme', (theme) => {
    render(<SideNavigation items={items} activeItemId="home" />);
    const home = screen.getByRole('button', { name: 'Home' });
    const background = resolveStyle(home, 'background-color');
    expect(contrast(resolveStyle(home, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
    const other = screen.getByRole('button', { name: 'Reports' });
    expect(contrast(resolveStyle(other, 'color'), [], theme)).toBeGreaterThanOrEqual(4.5);
  });
});
