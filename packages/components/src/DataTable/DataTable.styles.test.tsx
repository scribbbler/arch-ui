import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { DataTable } from './DataTable';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['DataTable/DataTable.css']);

const renderTable = () =>
  render(<DataTable sortable columns={[{ key: 'name', title: 'Name', sortable: true }]} data={[{ name: 'Ada' }]} />);

describe('DataTable styles', () => {
  it('sizes the sort icon with a token', () => {
    renderTable();
    const icon = screen.getByRole('button').querySelector('svg') as Element;
    expect(resolveStyle(icon, 'inline-size')).toBe('var(--size-icon-small)');
  });

  it('shows hover, pressed and focus on a header you can sort by', () => {
    renderTable();
    const button = screen.getByRole('button');
    expect(resolveStyle(button, 'background-color', ['hover'])).toBe('var(--color-background-hover)');
    expect(resolveStyle(button, 'background-color', ['hover', 'active'])).toBe('var(--color-background-active)');
    expect(resolveStyle(button, 'outline', ['focus-visible'])).toContain('var(--color-border-focus)');
  });

  it('sets cells in the same small text as Table', () => {
    renderTable();
    const cell = screen.getByText('Ada').closest('td') as Element;
    expect(resolveStyle(cell, 'font-size')).toBe('var(--typography-scale-paragraph-small-font-size)');
    expect(resolveStyle(cell, 'line-height')).toBe('var(--typography-scale-paragraph-small-line-height)');
  });

  it('puts the checkbox and the row actions level with the first line of text', () => {
    const { container } = render(
      <DataTable
        columns={[{ key: 'name', title: 'Name' }]}
        data={[{ id: 1, name: 'Ada' }]}
        isSelectable
        renderRowActions={() => <button type="button">More</button>}
      />
    );
    const checkbox = container.querySelector('tbody .superui-data-table__checkbox') as HTMLElement;
    const actions = container.querySelector('tbody .superui-data-table__actions-content') as HTMLElement;
    expect(resolveStyle(checkbox, 'margin-block')).toContain('paragraph-small-line-height');
    expect(resolveStyle(actions, 'margin-block')).toBe('calc(-1 * var(--spacing-component-xsmall))');
    for (const part of [checkbox, actions]) {
      expect(resolveStyle(part.closest('td') as Element, 'vertical-align')).toBe('top');
    }
  });

  it('keeps room for the name, so it does not break before it has to', () => {
    const { container, rerender } = render(
      <DataTable columns={[{ key: 'team', title: 'Team' }, { key: 'name', title: 'Name', isRowHeader: true }]} data={[{ team: 'Web', name: 'Site map 6' }]} />
    );
    const room = container.querySelector('th[scope="row"] > .superui-data-table__name-room') as Element;
    expect(room).toHaveAttribute('data-name', 'Site map 6');
    expect(room).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.superui-data-table__name-room')).toHaveLength(1);
    expect(screen.getByRole('rowheader', { name: 'Site map 6' })).toBeInTheDocument();

    rerender(<DataTable columns={[{ key: 'name', title: 'Name', minWidth: '80px' }]} data={[{ name: 'Site map 6' }]} />);
    expect(container.querySelector('.superui-data-table__name-room')).toBeNull();
  });

  it('has one space between the checkbox and the name, and two beside a line', () => {
    const props = { columns: [{ key: 'name', title: 'Name' }], data: [{ id: 1, name: 'Ada' }], isSelectable: true };
    const { container, rerender } = render(<DataTable {...props} />);
    const getSpace = () => resolveStyle(container.querySelector('td.superui-data-table__selection') as Element, 'padding-inline-end');
    expect(getSpace()).toBe('0px');
    rerender(<DataTable {...props} lines="grid" />);
    expect(getSpace()).not.toBe('0px');
  });
});

describe('DataTable on a panel of another color', () => {
  it('has no color of its own', () => {
    renderTable();
    expect(resolveStyle(screen.getByRole('table'), 'background-color')).toBe('');
    expect(resolveStyle(screen.getAllByRole('rowgroup')[0], 'background-color')).toBe('');
  });
});
