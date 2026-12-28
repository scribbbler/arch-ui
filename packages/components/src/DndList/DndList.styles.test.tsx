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
    const corner = 'var(--radius-component-large)';
    expect(resolveStyle(first, 'border-start-start-radius')).toBe(corner);
    expect(resolveStyle(first, 'border-end-end-radius')).toBe('');
    expect(resolveStyle(middle, 'border-start-start-radius')).toBe('');
    expect(resolveStyle(last, 'border-end-end-radius')).toBe(corner);
  });

  it('looks like a list: tall rows, a medium label and an icon that fills its box', () => {
    const { container } = render(<DndList items={[{ id: 'a', label: 'First' }]} onChange={() => undefined} />);
    expect(resolveStyle(screen.getByRole('listitem'), 'min-block-size')).toBe('var(--dnd-list-row-height)');
    expect(resolveStyle(screen.getByText('First'), 'font-weight')).toBe('var(--typography-scale-label-medium-font-weight)');
    expect(resolveStyle(container.querySelector('.superui-dnd-list__handle svg') as Element, 'inline-size')).toBe('100%');
  });

  it('has areas to press that fill the space around the small buttons, and end where the next begins', () => {
    render(<DndList items={[{ id: 'a', label: 'First' }]} onChange={() => undefined} removable hasMoveButtons />);
    const area = (name: RegExp, side: string) => resolveStyle(screen.getByRole('button', { name }), side, [], '::before');
    const names = [/up/i, /down/i, /remove/i];
    names.forEach((name) => expect(area(name, 'inset-block')).toBe('calc((var(--size-icon-large) - var(--size-target-minimum)) / 2)'));
    expect(area(/up/i, 'inset-inline-start')).toBe('calc(-1 * var(--spacing-component-large))');
    expect(area(/down/i, 'inset-inline')).toBe('calc(-1 * var(--spacing-component-xsmall))');
    expect(area(/remove/i, 'inset-inline-end')).toBe('calc(-1 * var(--spacing-component-large))');
  });

  it('has a light fill on hover and no frame', () => {
    render(<DndList items={[{ id: 'a', label: 'First' }]} onChange={() => undefined} />);
    const row = screen.getByRole('listitem');
    expect(resolveStyle(row, 'background-image', ['hover'])).toContain('var(--color-background-hover)');
    expect(resolveStyle(row, 'border', ['hover'])).toContain('transparent');
  });
});
