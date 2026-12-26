import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownwardIcon } from '@superuikit/icons/ArrowDownwardIcon';
import { ArrowUpwardIcon } from '@superuikit/icons/ArrowUpwardIcon';
import { SwapVertIcon } from '@superuikit/icons/SwapVertIcon';
import { useAnnouncer } from '../announcer';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { EmptyState } from '../EmptyState';
import { useLocale } from '../Locale';
import { Pagination, type PaginationProps } from '../Pagination';
import { Select } from '../Select';
import { Skeleton } from '../Skeleton';
import {
  useTableData,
  type RowId,
  type SortDirection,
  type TableDatePart,
  type TableDataColumn,
  type UseTableDataOptions,
} from '../table-data';
import { useScrollRegion } from '../table-scroll/useScrollRegion';
import { VisuallyHidden } from '../VisuallyHidden';
import { useColumnWindowing } from '../windowing';
import { ColumnEdge } from './ColumnEdge';
import { DEFAULT_LABELS, type DataTableLabels } from './DataTable.labels';
import { ACTIONS_KEY, DataTableRows, getAlignClass, getPinProps, SELECTION_KEY, type RowSize } from './DataTableRows';
import { DataTableTools, type DataTableSelection } from './DataTableTools';
import { useColumnWidths, type ColumnWidths } from './useColumnWidths';
import './DataTable.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type { SortDirection };

/** A column. Has everything of TableDataColumn too: type, getValue, format, options and more. */
export interface DataTableColumn<Row = any> extends TableDataColumn<Row> {
  /** Unique key matching the data object property. */
  key: string;
  /** Display title for the column header. */
  title: string;
  /** When true, the column can be sorted. */
  sortable?: boolean;
  /** Optional CSS width for the column. */
  width?: string;
  /** The narrowest it gets by itself, such as '200px'. The table then scrolls sideways sooner. */
  minWidth?: string;
  /** Optional custom render function for the cell content. */
  render?: (value: any, row: Row) => React.ReactNode;
  /** Adds a filter for this column. Its type decides which kind. */
  isFilterable?: boolean;
  /** For a date: other ways to filter than from day to day, in the order you give. */
  dateFilters?: readonly (TableDatePart | 'time')[];
  /** Lets people turn the filter around: all rows except these. Not for yes or no. */
  canFilterExcept?: boolean;
  /**
   * For a number: draws small bars above the range, so people see where most rows are. With
   * isServerDriven, give the bars yourself.
   */
  filterBars?: boolean | DataTableNumberBar[];
  /** Keeps the column in view while the others scroll sideways. Pinned columns come first. */
  isPinned?: boolean;
  /** Names the row, for screen readers and for its checkbox. Set it on one column. */
  isRowHeader?: boolean;
  /** Defaults to 'end' for the type 'number', and to 'start' for others. */
  align?: 'start' | 'center' | 'end';
}

/** One bar of the small picture above a range: how many rows have a number from min to max. */
export interface DataTableNumberBar {
  min: number;
  max: number;
  count: number;
}

export type DataTableSize = RowSize;
export type DataTableLines = 'horizontal' | 'vertical' | 'grid' | 'none';

export interface DataTableProps<Row = any> extends Omit<UseTableDataOptions<Row>, 'rows' | 'columns' | 'yes' | 'no'> {
  /** REQUIRED. Array of column definitions. */
  columns: DataTableColumn<Row>[];
  /** REQUIRED. Array of data objects to display as rows. */
  data: Row[];
  /** When true, enables sorting on columns with sortable set to true. */
  sortable?: boolean;
  /** When true, people can change the width of columns. */
  resizable?: boolean;
  /** When true, displays a loading state overlay. */
  loading?: boolean;
  /** Message displayed when the data array is empty. */
  emptyMessage?: string;
  /** Additional CSS class names. */
  className?: string;

  /** Names the table, and shows above it. */
  caption?: string;
  /** Names the table when there is no caption. */
  'aria-label'?: string;
  'aria-labelledby'?: string;

  /** Adds a search field. */
  isSearchable?: boolean;
  /** Adds a checkbox to each row. */
  isSelectable?: boolean;
  /** Names a row for its checkbox. Defaults to its row header, or its first column. */
  getRowName?: (row: Row) => string;
  /** Shows next to how many rows are selected. */
  renderBulkActions?: (selection: DataTableSelection<Row>) => React.ReactNode;
  /** Adds a last column. Use it for one or two buttons, or for a menu. */
  renderRowActions?: (row: Row) => React.ReactNode;
  /**
   * When the row actions show. With 'hover' they appear when people point at a row or reach it with
   * the keyboard. On a touch screen they always show. Defaults to 'always'.
   */
  showRowActions?: 'always' | 'hover';
  /** Points out one row, such as the one that is open. */
  markedRowId?: RowId;

  /** Lines between cells. Defaults to 'horizontal'. */
  lines?: DataTableLines;
  /** Space in the cells. Defaults to 'sm'. */
  size?: DataTableSize;
  /** Tints every other row. */
  isStriped?: boolean;
  /** The tallest the table gets, such as '480px'. The rest scrolls. */
  maxHeight?: string;
  /** Keeps the header in view while the rows scroll. Defaults to true with a maxHeight. */
  isHeaderPinned?: boolean;
  /** Draws only the rows near what people see. Defaults to true from 200 rows, with a maxHeight. */
  isWindowed?: boolean;

  /** Draws only the columns near what people see, for a table with dozens of columns. */
  isColumnWindowed?: boolean;

  /** The width of each column in pixels, by key. Held by your app together with onColumnWidthsChange. */
  columnWidths?: ColumnWidths;
  defaultColumnWidths?: ColumnWidths;
  onColumnWidthsChange?: (widths: ColumnWidths) => void;

  /** Shows this many placeholder rows while loading, instead of the overlay. */
  loadingRows?: number;
  /** Shows instead of emptyMessage. An EmptyState fits well. */
  emptyState?: React.ReactNode;

  /** Lets people choose how many rows a page has. */
  pageSizeOptions?: number[];
  /** Adds a button that asks for more rows. */
  onLoadMore?: () => void;
  isLoadingMore?: boolean;

  /** Replaces the built-in words. */
  labels?: Partial<DataTableLabels>;
  /** Replaces the words of the page buttons. */
  paginationLabels?: PaginationProps['labels'];
}

const SORT_ICONS: Record<SortDirection, React.ReactNode> = {
  asc: <ArrowUpwardIcon className="superui-data-table__sort-icon" />,
  desc: <ArrowDownwardIcon className="superui-data-table__sort-icon" />,
  none: <SwapVertIcon className="superui-data-table__sort-icon" />,
};
const ARIA_SORT = { asc: 'ascending', desc: 'descending', none: undefined } as const;

/** From here on, drawing every row is slow enough to notice. */
const MANY_ROWS = 200;

/** Wait until people stop typing, so a screen reader doesn't read every step. */
const ANNOUNCE_AFTER = 500;

/** Says a message each time it changes, but not at first. */
function useAnnounceChanges(message: string, isPaused: boolean) {
  const announce = useAnnouncer();
  const said = useRef<string | null>(null);
  useEffect(() => {
    if (isPaused || said.current === message) return undefined;
    if (said.current === null) {
      said.current = message;
      return undefined;
    }
    const timer = setTimeout(() => {
      said.current = message;
      announce(message);
    }, ANNOUNCE_AFTER);
    return () => clearTimeout(timer);
  }, [message, isPaused, announce]);
}

/* ─── DataTable ──────────────────────────────────────────────────────────────── */

/**
 * DataTable
 *
 * A table people can sort, search, filter and act on. It can hold thousands of rows, or get
 * them from your server.
 *
 * @example
 * <DataTable
 *   caption="Firings"
 *   columns={[
 *     { key: 'name', title: 'Name', sortable: true, isRowHeader: true },
 *     { key: 'cone', title: 'Cone', type: 'number', sortable: true, isFilterable: true },
 *   ]}
 *   data={firings}
 *   sortable
 *   isSearchable
 * />
 */
const DataTable = forwardRef<HTMLDivElement, DataTableProps>(function DataTable(
  {
    columns: givenColumns,
    data,
    sortable = false,
    resizable = false,
    loading = false,
    emptyMessage,
    className,
    caption,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    isSearchable = false,
    isSelectable = false,
    getRowName: givenRowName,
    renderBulkActions,
    renderRowActions,
    showRowActions = 'always',
    markedRowId,
    lines = 'horizontal',
    size = 'sm',
    isStriped = false,
    maxHeight,
    isHeaderPinned = Boolean(maxHeight),
    isWindowed: isWindowedProp,
    isColumnWindowed = false,
    columnWidths,
    defaultColumnWidths,
    onColumnWidthsChange,
    loadingRows,
    emptyState,
    pageSizeOptions,
    onLoadMore,
    isLoadingMore = false,
    labels: labelsProp,
    paginationLabels,
    ...dataOptions
  },
  ref
) {
  const { datatable } = useLocale();
  const labels = useMemo<DataTableLabels>(
    () => ({ ...DEFAULT_LABELS, loading: datatable.loadingState, ...labelsProp }),
    [datatable, labelsProp]
  );

  const table = useTableData({
    ...dataOptions,
    rows: data,
    columns: givenColumns,
    yes: labels.yes,
    no: labels.no,
  });
  const { sort, counts, visible, visibleSelection, page, pageSize, pageCount, getCellText } = table;
  const { isServerDriven = false, canSelectRow } = dataOptions;

  /* ─── Columns ──────────────────────────────────────────────────────────────── */

  const columns = useMemo(() => {
    const pinned = givenColumns.filter(({ isPinned }) => isPinned);
    return pinned.length ? [...pinned, ...givenColumns.filter(({ isPinned }) => !isPinned)] : givenColumns;
  }, [givenColumns]);

  const drawnKeys = [
    ...(isSelectable ? [SELECTION_KEY] : []),
    ...columns.map(({ key }) => key),
    ...(renderRowActions ? [ACTIONS_KEY] : []),
  ];
  const pinnedColumns = columns.filter(({ isPinned }) => isPinned).map(({ key }) => key);
  /* The checkbox belongs to the name beside it, so it stays too. */
  const pinnedKeys = pinnedColumns.length && isSelectable ? [SELECTION_KEY, ...pinnedColumns] : pinnedColumns;

  const isWindowed = isWindowedProp ?? (Boolean(maxHeight) && visible.length > MANY_ROWS);
  const hasRows = visible.length > 0 && !loading;

  const frameRef = useRef<HTMLDivElement>(null);
  const region = useScrollRegion(frameRef);
  const [ownWidths, setOwnWidths] = useState(defaultColumnWidths);
  const chosenWidths = columnWidths ?? ownWidths;
  const widths = useColumnWidths({
    frameRef,
    keys: drawnKeys,
    pinnedKeys,
    isNeeded: resizable || isWindowed || isColumnWindowed || pinnedKeys.length > 0 || Boolean(chosenWidths),
    isSteady: (isWindowed || isColumnWindowed) && hasRows,
    chosen: chosenWidths,
  });

  /* The last column takes the room that is left, so an edge stays under the pointer. */
  const lastKey = columns[columns.length - 1]?.key;
  const fillKey = chosenWidths && Object.keys(chosenWidths).length ? lastKey : undefined;
  const tableWidth = widths.fixed ? drawnKeys.reduce((sum, key) => sum + (widths.fixed?.[key] ?? 0), 0) : 0;

  /* Before the widths are known, the browser needs every column to work them out. */
  const fixedWidths = isColumnWindowed ? widths.fixed : null;
  const columnWindow = useColumnWindowing({
    widths: columns.map(({ key }) => fixedWidths?.[key] ?? 0),
    scrollRef: frameRef,
    pinnedCount: pinnedColumns.filter((key) => key in widths.offsets).length,
    startWidth: fixedWidths?.[SELECTION_KEY] ?? 0,
    columnsBefore: isSelectable ? 1 : 0,
    isDisabled: !fixedWidths,
  });

  const changeWidth = (key: string, width: number) => {
    const now = Object.fromEntries(columns.map((column) => [column.key, Math.round(widths.current?.[column.key] ?? 0)]));
    const next = { ...now, [key]: width };
    if (!columnWidths) setOwnWidths(next);
    onColumnWidthsChange?.(next);
  };

  /* ─── Rows ─────────────────────────────────────────────────────────────────── */

  const nameColumn = columns.find(({ isRowHeader }) => isRowHeader) ?? columns[0];
  const getRowName = useCallback(
    (row: unknown) => givenRowName?.(row) ?? (nameColumn ? getCellText(row, nameColumn) : ''),
    [givenRowName, nameColumn, getCellText]
  );

  const rowsBefore = pageSize ? (page - 1) * pageSize : 0;
  const hasPlaces = isWindowed || pageCount > 1;
  const selectableCount = canSelectRow ? visible.filter(({ row }) => canSelectRow(row)).length : visible.length;

  const hasTools = isSearchable || isSelectable || columns.some(({ isFilterable }) => isFilterable);
  const isEmpty = visible.length === 0 && !loading;

  /* ─── Announcements ────────────────────────────────────────────────────────── */

  const sortColumn = columns.find(({ key }) => key === sort?.key);
  useAnnounceChanges(labels.sorted(sortColumn?.title ?? '', sortColumn && sort ? sort.direction : 'none'), false);
  /* A plain table stays silent when its data arrives, as it always has. */
  const isCountQuiet = !hasTools && !onLoadMore && pageCount === 1;
  useAnnounceChanges(labels.rows(counts.matching, counts.total), loading || isLoadingMore || isCountQuiet);
  useAnnounceChanges(labels.selected(counts.selected, counts.selectedHidden), false);

  /* ─── Parts ────────────────────────────────────────────────────────────────── */

  const emptyContent = table.isNarrowed ? (
    <EmptyState
      kind="notFound"
      size="small"
      level={3}
      isAnnounced={false}
      title={labels.noMatchTitle}
      description={labels.noMatchText}
      action={
        <Button
          kind="secondary"
          size="compact"
          onClick={() => {
            table.clearNarrowing();
            frameRef.current?.parentElement?.querySelector<HTMLElement>('.superui-data-table__toolbar :is(input, button)')?.focus();
          }}
        >
          {labels.clearAll}
        </Button>
      }
    />
  ) : (
    (emptyState ?? emptyMessage ?? datatable.emptyState)
  );

  const hasSkeletons = loading && loadingRows !== undefined;
  const selectionPin = getPinProps(SELECTION_KEY, widths.offsets);

  const classes = [
    'superui-data-table',
    resizable && 'superui-data-table--resizable',
    `superui-data-table--${size}`,
    lines !== 'horizontal' && `superui-data-table--lines-${lines}`,
    isStriped && 'superui-data-table--striped',
    showRowActions === 'hover' && 'superui-data-table--quiet-actions',
    isHeaderPinned && 'superui-data-table--pinned-header',
    Object.keys(widths.offsets).length > 0 && 'superui-data-table--pinned-columns',
    widths.fixed && 'superui-data-table--fixed',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const tableVariables = widths.fixed
    ? ({ '--superui-data-table-width': `${tableWidth}px` } as React.CSSProperties)
    : undefined;
  const pinnedWidth = Object.keys(widths.offsets).reduce((sum, key) => sum + (widths.current?.[key] ?? 0), 0);
  const frameVariables = {
    ...(maxHeight && { '--superui-data-table-max-height': maxHeight }),
    ...(pinnedWidth && { '--superui-data-table-pinned-width': `${pinnedWidth}px` }),
  } as React.CSSProperties;

  return (
    <div ref={ref} className={classes}>
      {hasTools && (
        <DataTableTools
          table={table}
          columns={columns}
          rows={data}
          labels={labels}
          isSearchable={isSearchable}
          isServerDriven={isServerDriven}
          isLoading={loading}
          renderBulkActions={renderBulkActions}
          frameRef={frameRef}
        />
      )}
      <div
        ref={frameRef}
        className={['superui-data-table__wrapper', maxHeight && 'superui-data-table__wrapper--limited'].filter(Boolean).join(' ')}
        style={frameVariables}
        {...region}
      >
        <table
          className="superui-data-table__table"
          style={tableVariables}
          aria-busy={loading}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-colcount={columnWindow.isDrawingAll ? undefined : drawnKeys.length}
          aria-rowcount={hasPlaces ? counts.matching + 1 : undefined}
        >
          {caption && <caption className="superui-data-table__caption">{caption}</caption>}
          {widths.fixed && (
            <colgroup>
              {drawnKeys.map((key) => (
                <col
                  key={key}
                  className="superui-data-table__col"
                  style={
                    key === fillKey
                      ? undefined
                      : ({ '--superui-data-table-col-width': `${widths.fixed?.[key] ?? 0}px` } as React.CSSProperties)
                  }
                />
              ))}
            </colgroup>
          )}
          <thead className="superui-data-table__thead">
            <tr className="superui-data-table__tr" aria-rowindex={hasPlaces ? 1 : undefined}>
              {isSelectable && (
                <th
                  scope="col"
                  data-column={SELECTION_KEY}
                  className={['superui-data-table__th superui-data-table__selection', selectionPin.className].filter(Boolean).join(' ')}
                  style={selectionPin.style}
                >
                  {selectableCount > 0 ? (
                    <Checkbox
                      className="superui-data-table__checkbox"
                      checked={visibleSelection === 'all'}
                      indeterminate={visibleSelection === 'some'}
                      onChange={table.toggleVisible}
                    >
                      <VisuallyHidden>{labels.selectVisible(selectableCount)}</VisuallyHidden>
                    </Checkbox>
                  ) : (
                    <VisuallyHidden>{labels.selectionColumn}</VisuallyHidden>
                  )}
                </th>
              )}
              {columnWindow.parts.map((part) => {
                if (part.type === 'gap') return <td key={part.key} colSpan={part.count} className="superui-data-table__th" aria-hidden="true" />;
                const col = columns[part.index];
                const isSortable = sortable && col.sortable;
                const direction: SortDirection = sort?.key === col.key ? sort.direction : 'none';
                const pin = getPinProps(col.key, widths.offsets);
                const width = widths.current?.[col.key];
                const variables = {
                  ...(col.width && !widths.fixed && { '--superui-data-table-col-width': col.width }),
                  ...(col.minWidth && { '--superui-data-table-col-min-width': col.minWidth }),
                  ...pin.style,
                } as React.CSSProperties;

                return (
                  <th
                    key={col.key}
                    {...(!columnWindow.isDrawingAll && columnWindow.getCellProps(part.index))}
                    data-column={col.key}
                    className={[
                      'superui-data-table__th',
                      isSortable && 'superui-data-table__th--sortable',
                      col.width && !widths.fixed && 'superui-data-table__th--sized',
                      col.minWidth && 'superui-data-table__th--floored',
                      getAlignClass(col),
                      pin.className,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    scope="col"
                    aria-sort={ARIA_SORT[direction]}
                    style={variables}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        className="superui-data-table__sort-button"
                        onClick={() => table.toggleSort(col.key)}
                      >
                        <span className="superui-data-table__title">{col.title}</span>
                        <span className="superui-data-table__sort-indicator" aria-hidden="true">
                          {SORT_ICONS[direction]}
                        </span>
                      </button>
                    ) : (
                      <span className="superui-data-table__title">{col.title}</span>
                    )}
                    {resizable && width !== undefined && col.key !== lastKey && (
                      <ColumnEdge
                        label={labels.columnWidth(col.title)}
                        width={width}
                        onChange={(next) => changeWidth(col.key, next)}
                      />
                    )}
                  </th>
                );
              })}
              {renderRowActions && (
                <th scope="col" data-column={ACTIONS_KEY} className="superui-data-table__th superui-data-table__actions">
                  <VisuallyHidden>{labels.actionsColumn}</VisuallyHidden>
                </th>
              )}
            </tr>
          </thead>
          <DataTableRows
            entries={hasSkeletons ? [] : visible}
            columns={columns}
            columnWindow={columnWindow}
            offsets={widths.offsets}
            getCellText={getCellText}
            getRowName={getRowName}
            selectRow={labels.selectRow}
            canSelectRow={canSelectRow}
            onToggle={isSelectable ? table.toggleRow : undefined}
            renderActions={renderRowActions}
            search={isSearchable && !isServerDriven ? table.shownSearch : table.search}
            isSelected={table.isSelected}
            markedRowId={markedRowId}
            frameRef={frameRef}
            size={size}
            isWindowed={isWindowed}
            rowsBefore={rowsBefore}
            hasPlaces={hasPlaces}
            columnCount={drawnKeys.length}
          >
            {isEmpty && (
              <tr className="superui-data-table__tr superui-data-table__tr--message">
                <td className="superui-data-table__td superui-data-table__empty" colSpan={drawnKeys.length}>
                  {emptyContent}
                </td>
              </tr>
            )}
            {hasSkeletons &&
              Array.from({ length: loadingRows }, (_, row) => (
                /* Only the first row says something. The others would be read as empty cells. */
                <tr key={row} className="superui-data-table__tr superui-data-table__tr--message" aria-hidden={row > 0 || undefined}>
                  {drawnKeys.map((key, column) => (
                    <td key={key} className="superui-data-table__td">
                      {row === 0 && column === 0 && <VisuallyHidden>{labels.loading}</VisuallyHidden>}
                      <Skeleton />
                    </td>
                  ))}
                </tr>
              ))}
          </DataTableRows>
        </table>
        {loading && !hasSkeletons && (
          <div className="superui-data-table__loading" aria-live="polite">
            <span className="superui-data-table__loading-text">{labels.loading}</span>
          </div>
        )}
      </div>
      {onLoadMore && (
        <div className="superui-data-table__footer superui-data-table__footer--more">
          <Button kind="secondary" size="compact" isLoading={isLoadingMore} onClick={onLoadMore}>
            {labels.showMore}
          </Button>
        </div>
      )}
      {(pageCount > 1 || pageSizeOptions) && pageSize && (
        <div className="superui-data-table__footer">
          {pageSizeOptions && (
            <label className="superui-data-table__page-size">
              {labels.pageSize}
              <Select size="sm" value={String(pageSize)} onChange={(event) => table.setPageSize(Number(event.target.value))}>
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </label>
          )}
          {counts.matching > 0 && (
            <span className="superui-data-table__count">
              {labels.range(rowsBefore + 1, Math.min(rowsBefore + pageSize, counts.matching), counts.matching)}
            </span>
          )}
          {pageCount > 1 && (
            <Pagination
              className="superui-data-table__pages"
              totalPages={pageCount}
              currentPage={page}
              onChange={table.setPage}
              labels={paginationLabels}
            />
          )}
        </div>
      )}
    </div>
  );
});

export { DataTable };
export default DataTable;
