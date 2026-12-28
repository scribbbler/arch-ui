import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Menu } from './Menu';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Menu/Menu.css']);

describe('Menu styles', () => {
  it('highlights an item on hover, but not when disabled', () => {
    render(<Menu items={[{ label: 'Edit' }, { label: 'Delete', disabled: true }]} />);
    const [edit, remove] = screen.getAllByRole('menuitem');
    expect(resolveStyle(edit, 'background-color', ['hover'])).toBe('var(--menu-bg-hover)');
    expect(resolveStyle(remove, 'background-color', ['hover'])).toBe('transparent');
  });

  it('leaves a gap between the icon and the label', () => {
    render(<Menu items={[{ label: 'Edit', icon: <span>*</span> }]} />);
    const item = screen.getByRole('menuitem');
    expect(resolveStyle(item, 'display')).toBe('flex');
    expect(resolveStyle(item, 'gap')).toBe('var(--spacing-component-medium)');
  });

  it('draws the focus ring inside the item, where the menu does not clip it', () => {
    render(<Menu items={[{ label: 'Edit' }]} />);
    expect(resolveStyle(screen.getByRole('menuitem'), 'outline-offset', ['focus-visible'])).toContain('-1 *');
  });

  it('has rows of one height, with or without an icon', () => {
    const { container, rerender } = render(<Menu items={[{ label: 'Edit' }]} />);
    expect(resolveStyle(screen.getByRole('menuitem'), 'min-block-size')).toBe('var(--menu-item-height)');
    rerender(<Menu density="compact" items={[{ label: 'Edit' }]} />);
    expect(resolveStyle(screen.getByRole('menuitem'), 'min-block-size')).toBe('var(--menu-item-height-compact)');
    expect(resolveStyle(container.querySelector('.superui-menu') as Element, 'border')).toContain('var(--menu-border)');
  });
});

describe('Menu styles for the new items', () => {
  it('colors danger, but not when it is disabled', () => {
    render(<Menu items={[{ label: 'Delete', danger: true }, { label: 'Clear', danger: true, disabled: true }]} />);
    const [remove, clear] = screen.getAllByRole('menuitem');
    expect(resolveStyle(remove, 'color')).toBe('var(--color-text-danger)');
    expect(resolveStyle(clear, 'color')).toBe('var(--color-text-disabled)');
  });

  it('hides a menu under its submenu, but not the submenu', () => {
    render(
      <ul className="superui-menu superui-menu--floating superui-menu--covered" data-testid="under">
        <li><ul className="superui-menu superui-menu--floating" data-testid="over" /></li>
      </ul>
    );
    expect(resolveStyle(screen.getByTestId('under'), 'visibility')).toBe('hidden');
    expect(resolveStyle(screen.getByTestId('over'), 'visibility')).toBe('visible');
  });
});

describe.each(['light', 'dark'] as const)('Menu colors in the %s theme', (theme) => {
  it('has readable text and stands apart from a dark page', () => {
    render(<Menu items={[{ label: 'Edit' }]} />);
    const panel = screen.getByRole('menu');
    const background = createStyleResolver(['Menu/Menu.css'])(panel, 'background-color');
    expect(background).toBe('var(--menu-bg)');
    expect(contrast('var(--color-text-default)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-text-subtle)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('var(--color-text-danger)', [background], theme)).toBeGreaterThanOrEqual(4.5);
    if (theme === 'dark') {
      expect(contrast(background, ['var(--color-background-default)'], theme)).toBeGreaterThan(1.2);
    }
  });
});
