import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useTableData, type TableDataColumn, type UseTableDataOptions } from '.';

interface Booking {
  id: string;
  name: string;
  seats: number;
}

const columns: TableDataColumn<Booking>[] = [{ key: 'name', type: 'text' }, { key: 'seats', type: 'number' }];
const rows: Booking[] = [
  { id: 'c', name: 'Cleo', seats: 3 },
  { id: 'a', name: 'Ada', seats: 1 },
  { id: 'e', name: 'Eli', seats: 5 },
  { id: 'b', name: 'Bo', seats: 2 },
  { id: 'd', name: 'Dee', seats: 4 },
];

const setup = (options: Partial<UseTableDataOptions<Booking>> = {}) =>
  renderHook((props: Partial<UseTableDataOptions<Booking>>) => useTableData({ rows, columns, ...props }), {
    initialProps: options,
  });
type Result = ReturnType<typeof setup>['result'];
const getIds = (result: Result) => result.current.visible.map(({ id }) => id).join('');

afterEach(() => document.documentElement.removeAttribute('lang'));

describe('useTableData on its own', () => {
  it('shows every row as it came', () => {
    const { result } = setup();
    expect(getIds(result)).toBe('caebd');
    expect(result.current.counts).toEqual({ total: 5, matching: 5, visible: 5, selected: 0, selectedHidden: 0 });
    expect(result.current.isNarrowed).toBe(false);
  });

  it('starts from the values you give', () => {
    const { result } = setup({
      defaultSort: { key: 'name', direction: 'desc' },
      defaultFilters: { seats: { type: 'number', max: 4 } },
      defaultPageSize: 2,
      defaultPage: 2,
      defaultSelectedIds: ['a'],
    });
    expect(getIds(result)).toBe('ba');
    expect(result.current.isSelected('a')).toBe(true);
  });

  it('sorts, searches and filters together', () => {
    const { result } = setup();
    act(() => result.current.toggleSort('seats'));
    act(() => result.current.toggleSort('seats'));
    expect(getIds(result)).toBe('edcba');
    act(() => result.current.setSearch('e'));
    expect(getIds(result)).toBe('edc');
    act(() => result.current.setFilter('seats', { type: 'number', max: 4 }));
    expect(getIds(result)).toBe('dc');
    expect(result.current.counts).toMatchObject({ total: 5, matching: 2 });
    act(() => result.current.clearNarrowing());
    expect(getIds(result)).toBe('edcba');
  });

  it('removes a filter with null, or with nothing in it', () => {
    const { result } = setup({ defaultFilters: { seats: { type: 'number', max: 1 }, name: { type: 'text', contains: 'a' } } });
    act(() => result.current.setFilter('seats', null));
    act(() => result.current.setFilter('name', { type: 'text', contains: '' }));
    expect(result.current.filters).toEqual({});
  });

  it('goes back to page 1 after a sort, a filter, a search or another page size', () => {
    const { result } = setup({ defaultPageSize: 2 });
    const changes = [
      () => result.current.toggleSort('name'),
      () => result.current.setFilter('seats', { type: 'number', min: 1 }),
      () => result.current.setSearch(' '),
      () => result.current.setPageSize(1),
    ];
    for (const change of changes) {
      act(() => result.current.setPage(2));
      expect(result.current.page).toBe(2);
      act(change);
      expect(result.current.page).toBe(1);
    }
  });

  it('never shows a page that is gone', () => {
    const { result, rerender } = setup({ defaultPageSize: 2, defaultPage: 3 });
    expect(getIds(result)).toBe('d');
    rerender({ rows: rows.slice(0, 3) });
    expect(result.current.page).toBe(2);
    expect(getIds(result)).toBe('e');
  });
});

describe('useTableData selection', () => {
  it('keeps rows selected when a filter hides them, and counts them', () => {
    const { result } = setup({ defaultSelectedIds: ['a', 'e'] });
    act(() => result.current.setFilter('seats', { type: 'number', min: 2 }));
    expect(result.current.counts).toMatchObject({ selected: 2, selectedHidden: 1 });
    expect(result.current.selectedRows.map(({ name }) => name)).toEqual(['Ada', 'Eli']);
  });

  it('selects the page, then every match, then nothing', () => {
    const { result } = setup({ defaultPageSize: 2 });
    act(() => result.current.toggleRow('c'));
    expect(result.current.visibleSelection).toBe('some');
    act(() => result.current.toggleVisible());
    expect(result.current.visibleSelection).toBe('all');
    expect(result.current.counts.selected).toBe(2);
    act(() => result.current.selectMatching());
    expect(result.current.counts.selected).toBe(5);
    act(() => result.current.toggleVisible());
    expect(result.current.selectedIds).toEqual(['e', 'b', 'd']);
    act(() => result.current.clearSelection());
    expect(result.current.counts.selected).toBe(0);
  });

  it('leaves out rows that can not be selected', () => {
    const { result } = setup({ canSelectRow: ({ seats }) => seats > 2 });
    act(() => result.current.toggleVisible());
    expect(result.current.selectedIds).toEqual(['c', 'e', 'd']);
    expect(result.current.visibleSelection).toBe('all');
  });

  it('forgets a row that was deleted', () => {
    const { result, rerender } = setup({ defaultSelectedIds: ['a', 'c'] });
    rerender({ rows: rows.slice(1) });
    expect(result.current.selectedIds).toEqual(['a']);
  });

  it('follows a row by its id, or by its place when it has none', () => {
    const own = setup({ getRowId: ({ name }) => name, defaultSelectedIds: ['Ada'] });
    expect(own.result.current.selectedRows).toHaveLength(1);
    const plain = renderHook(() => useTableData({ rows: [{ name: 'x' }, { name: 'y' }], columns: [{ key: 'name' }] }));
    expect(plain.result.current.visible.map(({ id }) => id)).toEqual([0, 1]);
  });
});

describe('useTableData held by the app', () => {
  it('reports changes and waits for the new value', () => {
    const handlers = {
      onSortChange: vi.fn(),
      onFiltersChange: vi.fn(),
      onSearchChange: vi.fn(),
      onSelectionChange: vi.fn(),
      onPageChange: vi.fn(),
      onPageSizeChange: vi.fn(),
    };
    const held = { sort: null, filters: {}, search: '', selectedIds: [], page: 1, pageSize: 2, ...handlers };
    const { result, rerender } = setup(held);
    act(() => {
      result.current.toggleSort('name');
      result.current.setFilter('name', { type: 'text', contains: 'a' });
      result.current.setSearch('a');
      result.current.toggleRow('a');
      result.current.setPage(2);
      result.current.setPageSize(3);
    });
    expect(getIds(result)).toBe('ca');
    expect(handlers.onSortChange).toHaveBeenCalledWith({ key: 'name', direction: 'asc' });
    expect(handlers.onFiltersChange).toHaveBeenCalledWith({ name: { type: 'text', contains: 'a' } });
    expect(handlers.onSearchChange).toHaveBeenCalledWith('a');
    expect(handlers.onSelectionChange).toHaveBeenCalledWith(['a']);
    expect(handlers.onPageChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(handlers.onPageSizeChange).toHaveBeenCalledWith(3);

    rerender({ ...held, sort: { key: 'name', direction: 'asc' } });
    expect(getIds(result)).toBe('ab');
  });
});

describe('useTableData with a server', () => {
  it('leaves the rows alone, and takes the total from you', () => {
    const { result } = setup({
      isServerDriven: true,
      totalRows: 340,
      defaultPageSize: 5,
      defaultPage: 4,
      defaultSort: { key: 'name', direction: 'asc' },
      defaultSearch: 'zzz',
      defaultSelectedIds: ['a', 'on another page'],
    });
    expect(getIds(result)).toBe('caebd');
    expect(result.current.pageCount).toBe(68);
    expect(result.current.page).toBe(4);
    expect(result.current.counts).toEqual({ total: 340, matching: 340, visible: 5, selected: 2, selectedHidden: 1 });
  });
});

describe('useTableData language', () => {
  const amounts = [{ id: 1, amount: 1234.5 }];
  const Amount = () => {
    const { visible, getCellText } = useTableData({ rows: amounts, columns: [{ key: 'amount', type: 'number' }] });
    return <>{getCellText(visible[0].row, { key: 'amount', type: 'number' })}</>;
  };

  it('follows the page, also when it changes', async () => {
    document.documentElement.lang = 'de';
    const { result } = renderHook(() => useTableData({ rows: amounts, columns: [] }));
    expect(result.current.locale).toBe('de');
    await act(async () => {
      document.documentElement.lang = 'fr';
    });
    expect(result.current.locale).toBe('fr');
  });

  it('does not break on a language that is not one', () => {
    document.documentElement.lang = 'not a language!';
    const { result } = renderHook(() => useTableData({ rows: amounts, columns: [] }));
    expect(result.current.locale).toBeUndefined();
  });

  it('writes US English on a server', () => {
    expect(renderToString(<Amount />)).toBe('1,234.5');
  });
});
