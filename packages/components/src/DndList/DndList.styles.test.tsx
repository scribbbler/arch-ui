import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { DndList } from './DndList';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['DndList/DndList.css']);

describe('DndList styles', () => {
  it('draws the focus ring of an item inside it, where a neighbour cannot cover it', () => {
    render(<DndList items={[{ id: 'a', label: 'First' }]} onChange={() => undefined} />);
    const item = screen.getByText('First').closest('.superui-dnd-list__item') as Element;
    expect(resolveStyle(item, 'outline', ['focus-visible'])).toContain('var(--color-border-focus)');
    expect(resolveStyle(item, 'outline-offset', ['focus-visible'])).toBe('calc(-1 * var(--border-width-focus))');
  });

  it('rounds the outer corners of the whole block, and not those between items', () => {
    render(<DndList items={['a', 'b', 'c'].map((id) => ({ id, label: id }))} onChange={() => undefined} />);
    const [first, middle, last] = screen.getAllByRole('listitem');
    const corner = 'var(--radius-component-lg)';
    expect(resolveStyle(first, 'border-start-start-radius')).toBe(corner);
    expect(resolveStyle(first, 'border-end-end-radius')).toBe('');
    expect(resolveStyle(middle, 'border-start-start-radius')).toBe('');
    expect(resolveStyle(last, 'border-end-end-radius')).toBe(corner);
  });
});
