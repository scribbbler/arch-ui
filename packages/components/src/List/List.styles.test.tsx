import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { List, ListItem } from './List';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['List/List.css']);

describe('List styles', () => {
  it('shows hover and pressed layers only on rows you can press', () => {
    render(
      <List>
        <ListItem onClick={() => undefined}>Open</ListItem>
        <ListItem>Plain</ListItem>
      </List>
    );
    const [open, plain] = screen.getAllByRole('listitem');
    expect(resolveStyle(open, 'background-color', ['hover'])).toBe('var(--color-background-hover)');
    expect(resolveStyle(open, 'background-color', ['hover', 'active'])).toBe('var(--color-background-active)');
    expect(resolveStyle(plain, 'background-color', ['hover'])).toBe('var(--color-background-default)');
  });

  it('has a real outline as its focus ring, so high contrast mode shows it', () => {
    render(<List><ListItem onClick={() => undefined}>Row</ListItem></List>);
    const action = screen.getByRole('button');
    const resolve = createStyleResolver(['List/List.css']);
    expect(resolve(action, 'outline', ['focus-visible'])).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    expect(resolve(action, 'box-shadow', ['focus-visible'])).toBe('');
  });
});
