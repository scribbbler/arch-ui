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

  it('tells the current item from the others by its color, and not by a wider word', () => {
    render(<SideNavigation items={items} activeItemId="home" />);
    const [home, reports] = ['Home', 'Reports'].map((name) => screen.getByRole('button', { name }));
    expect(resolveStyle(reports, 'color')).toBe('var(--side-navigation-text)');
    expect(resolveStyle(reports, 'color', ['hover'])).toBe('var(--color-text-default)');
    expect(resolveStyle(home, 'color', ['hover'])).toBe('var(--side-navigation-text-current)');
    for (const item of [home, reports]) expect(resolveStyle(item, 'font-weight')).toBe('var(--typography-emphasis-medium)');
  });

  it('keeps a disabled item light gray on hover', () => {
    render(<SideNavigation items={[{ itemId: 'home', title: 'Home', disabled: true }]} />);
    expect(resolveStyle(screen.getByRole('button'), 'color', ['hover'])).toBe('var(--color-text-disabled)');
  });

  it('makes a name in the footer stronger than the line under it', () => {
    render(<SideNavigation items={items} footer={<><strong>Ada Reed</strong> Design team</>} />);
    const name = screen.getByText('Ada Reed');
    expect(resolveStyle(name, 'color')).toBe('var(--color-text-default)');
    expect(resolveStyle(name, 'font-weight')).toBe('var(--typography-emphasis-medium)');
    expect(resolveStyle(name.parentElement as Element, 'color')).toBe('var(--color-text-subtle)');
  });

  it('lines the header and footer up with the icons', () => {
    render(<SideNavigation items={items} header="Workspace" footer="Ada Reed" />);
    const start = 'calc(var(--spacing-component-xlarge) + var(--side-navigation-indicator-width))';
    for (const text of ['Workspace', 'Ada Reed']) expect(resolveStyle(screen.getByText(text), 'padding-inline')).toBe(start);
  });

  it('keeps the line of the current item at the start when collapsed', () => {
    render(<SideNavigation items={items} activeItemId="home" collapsed />);
    const home = screen.getAllByRole('button')[0];
    expect(resolveStyle(home, 'border-inline-start-color')).toBe('var(--side-navigation-indicator)');
    expect(resolveStyle(home, 'border-block-end')).toBe('');
  });
});
