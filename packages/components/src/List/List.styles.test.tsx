import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { List, ListHeading, ListItem } from './List';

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

  it('has the same space before a picture, after it, and after what is at the end', () => {
    const { container } = render(
      <List>
        {(['small', 'medium', 'large'] as const).map((size) => (
          <ListItem key={size} artwork={<svg />} artworkSize={size} endEnhancer="2 days">Order</ListItem>
        ))}
        <ListItem endEnhancer="2 days" control={<input type="checkbox" />}>Choice</ListItem>
        <ListHeading heading="Orders" endEnhancer="See all" />
      </List>
    );
    const all = (part: string) => [...container.querySelectorAll<HTMLElement>(`.superui-list-${part}`)];
    const artworks = all('item__artwork');
    expect(artworks).toHaveLength(3);
    for (const artwork of artworks) {
      expect(resolveStyle(artwork, 'margin-inline-start')).toBe('var(--list-padding-x)');
      for (const property of ['width', 'padding-inline-start', 'padding-inline-end']) expect(resolveStyle(artwork, property)).toBe('');
    }
    const ends = all('item__end-enhancer').map((end) => resolveStyle(end, 'margin-inline-end'));
    /* In the last one, the checkbox is at the end and has the space. */
    expect(ends).toEqual([...Array(3).fill('var(--list-padding-x)'), '']);
    expect(resolveStyle(all('heading__end')[0], 'margin-inline-end')).toBe('var(--list-padding-x)');
  });

  it('gives the heading only the room that is left, so the end is not cut', () => {
    const { container } = render(<List><ListHeading heading="Orders" endEnhancer="12 orders" /></List>);
    const start = container.querySelector<HTMLElement>('.superui-list-heading__start') as HTMLElement;
    expect(resolveStyle(start, 'flex-basis')).toBe('0px');
    /* A cut end would also cut the focus ring of a button in it. */
    expect(resolveStyle(container.querySelector('.superui-list-heading__end') as HTMLElement, 'overflow')).toBe('');
    expect(resolveStyle(start, 'width')).toBe('');
  });
});
