import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  createCellWriter,
  filterEntries,
  getNextSort,
  getPageCount,
  isFilterSet,
  isLanguage,
  searchEntries,
  sortEntries,
  type CellWriter,
  type RowId,
  type TableDataColumn,
  type TableEntry,
  type TableFilter,
  type TableFilters,
  type TableSort,
} from './tableData';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface UseTableDataOptions<Row> {
  /** All rows. With isServerDriven, only the rows to show now. */
  rows: Row[];
  columns: TableDataColumn<Row>[];
  /** Names a row, so it stays selected when rows move. Defaults to `row.id`, then its place in the data. */
  getRowId?: (row: Row, index: number) => RowId;
  /** Says which rows can be selected. Defaults to all. */
  canSelectRow?: (row: Row) => boolean;

  /** Each of these can be held by your app (`sort` with `onSortChange`) or by the hook (`defaultSort`). */
  sort?: TableSort | null;
  defaultSort?: TableSort | null;
  onSortChange?: (sort: TableSort | null) => void;
  filters?: TableFilters;
  defaultFilters?: TableFilters;
  onFiltersChange?: (filters: TableFilters) => void;
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (search: string) => void;
  selectedIds?: RowId[];
  defaultSelectedIds?: RowId[];
  onSelectionChange?: (selectedIds: RowId[]) => void;
  /** The first page is 1. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Rows on one page. Without it, all rows are on one page. */
  pageSize?: number;
  defaultPageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;

  /**
   * Your server sorts, filters, searches and pages. The hook then only holds the choices and
   * reports them. Give it the rows that came back, and totalRows.
   */
  isServerDriven?: boolean;
  /** With isServerDriven: how many rows match on the server. */
  totalRows?: number;

  /** The language to sort and write in. Defaults to the `lang` of the page. */
  locale?: string;
  /** Written for true and false. */
  yes?: string;
  no?: string;
}

export interface TableCounts {
  /** Rows before filters and search. Same as `matching` when a server does that. */
  total: number;
  /** Rows that match the filters and the search. */
  matching: number;
  /** Rows on this page. */
  visible: number;
  selected: number;
  /** Selected rows that are not on this page, or don't match. */
  selectedHidden: number;
}

export interface TableData<Row> {
  sort: TableSort | null;
  filters: TableFilters;
  search: string;
  page: number;
  pageSize: number | undefined;
  pageCount: number;
  counts: TableCounts;
  /** The rows to draw, with their ids. */
  visible: TableEntry<Row>[];
  /** Every row that matches, on all pages. */
  matching: TableEntry<Row>[];
  selectedIds: RowId[];
  /** The selected rows the hook has. A server may have more. */
  selectedRows: Row[];
  /** Whether the rows on this page are selected. */
  visibleSelection: 'none' | 'some' | 'all';
  /** Whether a search or filter leaves rows out. */
  isNarrowed: boolean;
  /** The search the rows are for. It can be a moment behind while people type. */
  shownSearch: string;
  /** The language in use. */
  locale: string | undefined;
  getCellText: CellWriter;
  isSelected: (id: RowId) => boolean;
  setSort: (sort: TableSort | null) => void;
  /** Goes to the next order: up, down, then none. */
  toggleSort: (key: string) => void;
  /** Sets the filter of one column. `null`, or a filter with nothing in it, removes it. */
  setFilter: (key: string, filter: TableFilter | null) => void;
  setSearch: (search: string) => void;
  /** Removes every filter and the search. */
  clearNarrowing: () => void;
  toggleRow: (id: RowId) => void;
  /** Selects the rows on this page. If all are selected, it takes them out. */
  toggleVisible: () => void;
  /** Selects every row that matches, on all pages. */
  selectMatching: () => void;
  clearSelection: () => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** Holds a value, unless the app does. The setter stays the same between renders. */
function useControllable<Value>(
  controlled: Value | undefined,
  initial: Value,
  onChange: ((value: Value) => void) | undefined
): [Value, (value: Value) => void] {
  const [own, setOwn] = useState(initial);
  const value = controlled === undefined ? own : controlled;
  const latest = useLatest({ isControlled: controlled !== undefined, onChange });
  const setValue = useCallback(
    (next: Value) => {
      if (!latest.current.isControlled) setOwn(next);
      latest.current.onChange?.(next);
    },
    [latest]
  );
  return [value, setValue];
}

/** The newest value, for event handlers that must not change with every render. */
function useLatest<Value>(value: Value) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

const EMPTY_FILTERS: TableFilters = {};
const EMPTY_IDS: RowId[] = [];

const watchLanguage = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['lang'] });
  return () => observer.disconnect();
};

/** The language of the page. The server can't know it, so there it is US English. */
function usePageLanguage(): string | undefined {
  const lang = useSyncExternalStore(watchLanguage, () => document.documentElement.lang, () => 'en-US');
  return lang && isLanguage(lang) ? lang : undefined;
}

function getDefaultId<Row>(row: Row, index: number): RowId {
  const id = (row as { id?: unknown } | null)?.id;
  return typeof id === 'string' || typeof id === 'number' ? id : index;
}

/* ─── Hook ───────────────────────────────────────────────────────────────────── */

/**
 * useTableData
 *
 * Sorts, filters, searches, selects and pages rows. It draws nothing, so use it with any
 * table. Keep `columns` and `rows` the same between renders, or they are worked out again.
 *
 * @example
 * const firings = useTableData({ rows, columns, defaultSort: { key: 'date', direction: 'desc' } });
 * firings.visible.map(({ id, row }) => <Tr key={id}>…</Tr>);
 */
export function useTableData<Row>(options: UseTableDataOptions<Row>): TableData<Row> {
  const {
    rows,
    columns,
    getRowId = getDefaultId,
    canSelectRow,
    isServerDriven = false,
    totalRows,
    yes = 'Yes',
    no = 'No',
  } = options;

  const pageLanguage = usePageLanguage();
  const locale = options.locale ?? pageLanguage;

  const [sort, setSortValue] = useControllable(options.sort, options.defaultSort ?? null, options.onSortChange);
  const [filters, setFilters] = useControllable(
    options.filters,
    options.defaultFilters ?? EMPTY_FILTERS,
    options.onFiltersChange
  );
  const [search, setSearchValue] = useControllable(options.search, options.defaultSearch ?? '', options.onSearchChange);
  const [storedIds, setSelectedIds] = useControllable(
    options.selectedIds,
    options.defaultSelectedIds ?? EMPTY_IDS,
    options.onSelectionChange
  );
  const [wantedPage, setPageValue] = useControllable(options.page, options.defaultPage ?? 1, options.onPageChange);
  const [pageSize, setPageSizeValue] = useControllable<number | undefined>(
    options.pageSize,
    options.defaultPageSize,
    options.onPageSizeChange as ((pageSize: number | undefined) => void) | undefined
  );

  /* ─── Rows ─────────────────────────────────────────────────────────────────── */

  /* Typing stays quick, because the rows may follow a moment later. */
  const shownSearch = useDeferredValue(search);
  const getCellText = useMemo(() => createCellWriter({ locale, yes, no }), [locale, yes, no]);

  /* getRowId is often written in place, so it's new each time. Only new rows need new ids. */
  const entries = useMemo(
    () => rows.map((row, index): TableEntry<Row> => ({ row, index, id: getRowId(row, index) })),
    [rows]
  );
  const filtered = useMemo(
    () => (isServerDriven ? entries : filterEntries(entries, filters, columns, getCellText)),
    [isServerDriven, entries, filters, columns, getCellText]
  );
  const found = useMemo(
    () => (isServerDriven ? filtered : searchEntries(filtered, shownSearch, columns, getCellText)),
    [isServerDriven, filtered, shownSearch, columns, getCellText]
  );
  const matching = useMemo(
    () => (isServerDriven ? found : sortEntries(found, sort, columns, locale)),
    [isServerDriven, found, sort, columns, locale]
  );

  const matchingCount = isServerDriven ? (totalRows ?? entries.length) : matching.length;
  const pageCount = getPageCount(matchingCount, pageSize);
  /* Fewer rows can leave people on a page that is gone. */
  const page = Math.min(Math.max(1, wantedPage), pageCount);
  const visible = useMemo(
    () => (isServerDriven || !pageSize ? matching : matching.slice((page - 1) * pageSize, page * pageSize)),
    [isServerDriven, matching, page, pageSize]
  );

  /* ─── Selection ────────────────────────────────────────────────────────────── */

  const { selectedIds, selectedRows } = useMemo(() => {
    if (!storedIds.length) return { selectedIds: storedIds, selectedRows: [] };
    const stored = new Set(storedIds);
    const known = entries.filter(({ id }) => stored.has(id));
    return {
      /* A row that was deleted is no longer selected. A server has rows that we don't. */
      selectedIds: isServerDriven || known.length === storedIds.length ? storedIds : known.map(({ id }) => id),
      selectedRows: known.map(({ row }) => row),
    };
  }, [storedIds, entries, isServerDriven]);

  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const isSelected = useCallback((id: RowId) => selected.has(id), [selected]);

  const isSelectable = ({ row }: TableEntry<Row>) => !canSelectRow || canSelectRow(row);
  const visibleSelected = selected.size ? visible.filter(({ id }) => selected.has(id)).length : 0;
  const selectableCount = canSelectRow ? visible.filter(isSelectable).length : visible.length;
  const visibleSelection = !visibleSelected ? 'none' : visibleSelected >= selectableCount ? 'all' : 'some';

  /* ─── Changes ──────────────────────────────────────────────────────────────── */

  const latest = useLatest({ sort, filters, search, wantedPage, selected, visible, matching, visibleSelection, isSelectable });

  /** Another order or other rows start again at the first page. */
  const goToStart = useCallback(() => {
    if (latest.current.wantedPage !== 1) setPageValue(1);
  }, [latest, setPageValue]);

  const setSort = useCallback(
    (next: TableSort | null) => {
      setSortValue(next);
      goToStart();
    },
    [setSortValue, goToStart]
  );

  const toggleSort = useCallback((key: string) => setSort(getNextSort(latest.current.sort, key)), [latest, setSort]);

  const setFilter = useCallback(
    (key: string, filter: TableFilter | null) => {
      const others = Object.entries(latest.current.filters).filter(([name]) => name !== key);
      setFilters(Object.fromEntries(isFilterSet(filter) ? [...others, [key, filter]] : others));
      goToStart();
    },
    [latest, setFilters, goToStart]
  );

  const setSearch = useCallback(
    (next: string) => {
      setSearchValue(next);
      goToStart();
    },
    [setSearchValue, goToStart]
  );

  const clearNarrowing = useCallback(() => {
    if (Object.keys(latest.current.filters).length) setFilters(EMPTY_FILTERS);
    if (latest.current.search) setSearchValue('');
    goToStart();
  }, [latest, setFilters, setSearchValue, goToStart]);

  const toggleRow = useCallback(
    (id: RowId) => {
      const next = new Set(latest.current.selected);
      if (!next.delete(id)) next.add(id);
      setSelectedIds(Array.from(next));
    },
    [latest, setSelectedIds]
  );

  const select = useCallback(
    (wanted: TableEntry<Row>[]) => {
      const next = new Set(latest.current.selected);
      wanted.filter(latest.current.isSelectable).forEach(({ id }) => next.add(id));
      setSelectedIds(Array.from(next));
    },
    [latest, setSelectedIds]
  );

  const toggleVisible = useCallback(() => {
    const now = latest.current;
    if (now.visibleSelection !== 'all') return select(now.visible);
    const next = new Set(now.selected);
    now.visible.forEach(({ id }) => next.delete(id));
    setSelectedIds(Array.from(next));
  }, [latest, select, setSelectedIds]);

  const selectMatching = useCallback(() => select(latest.current.matching), [latest, select]);
  const clearSelection = useCallback(() => setSelectedIds(EMPTY_IDS), [setSelectedIds]);

  const setPageSize = useCallback(
    (next: number) => {
      setPageSizeValue(next);
      goToStart();
    },
    [setPageSizeValue, goToStart]
  );

  return {
    sort,
    filters,
    search,
    page,
    pageSize,
    pageCount,
    counts: {
      total: isServerDriven ? matchingCount : entries.length,
      matching: matchingCount,
      visible: visible.length,
      selected: selectedIds.length,
      selectedHidden: selectedIds.length - visibleSelected,
    },
    visible,
    matching,
    selectedIds,
    selectedRows,
    visibleSelection,
    isNarrowed: Boolean(search.trim()) || Object.values(filters).some(isFilterSet),
    shownSearch,
    locale,
    getCellText,
    isSelected,
    setSort,
    toggleSort,
    setFilter,
    setSearch,
    clearNarrowing,
    toggleRow,
    toggleVisible,
    selectMatching,
    clearSelection,
    setPage: setPageValue,
    setPageSize,
  };
}
