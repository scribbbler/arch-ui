import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast, type Theme } from '../test-utils/contrast';
import { TreeView } from './TreeView';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['TreeView/TreeView.css']);

describe('TreeView styles', () => {
  it.each<Theme>(['light', 'dark'])('has a readable selected item in the %s theme', (theme) => {
    render(<TreeView items={[{ id: 'a', label: 'Files' }]} selectedId="a" />);
    const content = screen.getByText('Files').closest('.superui-tree-view__node-content') as Element;
    const background = resolveStyle(content, 'background-color');
    expect(background).toBe('var(--tree-view-bg-selected)');
    expect(resolveStyle(content, 'background-color', ['hover'])).toBe(background);
    expect(contrast(resolveStyle(content, 'color'), [background], theme)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('TreeView rows', () => {
  it('lines up the words of rows with and without an arrow', () => {
    const { container } = render(
      <TreeView items={[{ id: 'a', label: 'Folder', children: [{ id: 'c', label: 'Child' }] }, { id: 'b', label: 'File' }]} />
    );
    const arrow = container.querySelector('.superui-tree-view__toggle') as Element;
    const space = container.querySelector('.superui-tree-view__toggle-spacer') as Element;
    expect(arrow.querySelector('svg')).toBeInTheDocument();
    expect(resolveStyle(arrow, 'min-inline-size')).toBe('var(--size-icon-small)');
    expect(resolveStyle(space, 'inline-size')).toBe('var(--size-icon-small)');
    expect(resolveStyle(space.parentElement as Element, 'min-block-size')).toBe('var(--size-control-small)');
  });
});

it('gives what is at the end of a selected row its own colors in high contrast mode', () => {
  const { container } = render(<TreeView items={[{ id: 'a', label: 'Files', endEnhancer: <button type="button">Rename</button> }]} selectedId="a" />);
  const resolve = createStyleResolver(['TreeView/TreeView.css'], { queries: { '(forced-colors: active)': true } });
  expect(resolve(container.querySelector('.superui-tree-view__node-content') as Element, 'forced-color-adjust')).toBe('none');
  const end = container.querySelector('.superui-tree-view__end') as Element;
  expect(resolve(end, 'forced-color-adjust')).toBe('auto');
  expect(resolve(end, 'background-color')).toBe('canvas');
});
