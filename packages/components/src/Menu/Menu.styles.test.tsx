import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Menu } from './Menu';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['Menu/Menu.css']);

describe('Menu styles', () => {
  it('highlights an item on hover, but not when disabled', () => {
    render(<Menu items={[{ label: 'Edit' }, { label: 'Delete', disabled: true }]} />);
    const [edit, remove] = screen.getAllByRole('menuitem');
    expect(resolveStyle(edit, 'background-color', ['hover'])).toBe('var(--color-background-muted)');
    expect(resolveStyle(remove, 'background-color', ['hover'])).toBe('transparent');
  });

  it('leaves a gap between the icon and the label', () => {
    render(<Menu items={[{ label: 'Edit', icon: <span>*</span> }]} />);
    const item = screen.getByRole('menuitem');
    expect(resolveStyle(item, 'display')).toBe('flex');
    expect(resolveStyle(item, 'gap')).toBe('var(--spacing-8)');
  });

  it('draws the focus ring inside the item, where the menu does not clip it', () => {
    render(<Menu items={[{ label: 'Edit' }]} />);
    expect(resolveStyle(screen.getByRole('menuitem'), 'outline-offset', ['focus-visible'])).toContain('-1 *');
  });
});
