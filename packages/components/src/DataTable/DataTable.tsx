import React, { forwardRef, useState, useCallback } from 'react';
import { ArrowDownwardIcon } from '@superuikit/icons/ArrowDownwardIcon';
import { ArrowUpwardIcon } from '@superuikit/icons/ArrowUpwardIcon';
import { SwapVertIcon } from '@superuikit/icons/SwapVertIcon';
import { useLocale } from '../Locale';
import './DataTable.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface DataTableColumn {
  /** Unique key matching the data object property. */
  key: string;
  /** Display title for the column header. */
  title: string;
  /** When true, the column can be sorted. */
  sortable?: boolean;
  /** Optional CSS width for the column. */
  width?: string;
  /** Optional custom render function for the cell content. */
  render?: (value: any, row: any) => React.ReactNode;
}

export type SortDirection = 'asc' | 'desc' | 'none';

export interface DataTableProps {
  /** REQUIRED. Array of column definitions. */
  columns: DataTableColumn[];
  /** REQUIRED. Array of data objects to display as rows. */
  data: any[];
  /** When true, enables sorting on columns with sortable set to true. */
  sortable?: boolean;
  /** When true, columns can be resized. */
  resizable?: boolean;
  /** When true, displays a loading state overlay. */
  loading?: boolean;
  /** Message displayed when the data array is empty. */
  emptyMessage?: string;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── DataTable ──────────────────────────────────────────────────────────────── */

/**
 * DataTable
 *
 * A feature-rich data table with sorting, filtering, and pagination.
 *
 * @example
 * <DataTable
 *   columns={[
 *     { key: 'name', title: 'Name', sortable: true },
 *     { key: 'email', title: 'Email' },
 *   ]}
 *   data={[{ name: 'Alice', email: 'alice@example.com' }]}
 *   sortable
 * />
 */
const DataTable = forwardRef<HTMLDivElement, DataTableProps>(function DataTable(
  {
    columns,
    data,
    sortable = false,
    resizable = false,
    loading = false,
    emptyMessage: emptyMessageProp,
    className,
  },
  ref
) {
  const locale = useLocale();
  const emptyMessage = emptyMessageProp ?? locale.datatable.emptyState;
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('none');

  const handleSort = useCallback(
    (key: string) => {
      if (!sortable) return;
      if (sortKey === key) {
        setSortDirection((prev) =>
          prev === 'none' ? 'asc' : prev === 'asc' ? 'desc' : 'none'
        );
      } else {
        setSortKey(key);
        setSortDirection('asc');
      }
    },
    [sortable, sortKey]
  );

  const sortedData = React.useMemo(() => {
    if (!sortKey || sortDirection === 'none') return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortDirection]);

  const classes = [
    'superui-data-table',
    resizable && 'superui-data-table--resizable',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} className={classes}>
      <div className="superui-data-table__wrapper">
        <table className="superui-data-table__table" aria-busy={loading}>
          <thead className="superui-data-table__thead">
            <tr className="superui-data-table__tr">
              {columns.map((col) => {
                const isSortable = sortable && col.sortable;
                const ariaSortValue =
                  sortKey === col.key && sortDirection !== 'none'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined;

                return (
                  <th
                    key={col.key}
                    className={[
                      'superui-data-table__th',
                      isSortable && 'superui-data-table__th--sortable',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    scope="col"
                    aria-sort={ariaSortValue}
                    style={col.width ? ({ '--superui-data-table-col-width': col.width } as React.CSSProperties) : undefined}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        className="superui-data-table__sort-button"
                        onClick={() => handleSort(col.key)}
                      >
                        {col.title}
                        <span className="superui-data-table__sort-indicator" aria-hidden="true">
                          {sortKey === col.key && sortDirection === 'asc' && <ArrowUpwardIcon className="superui-data-table__sort-icon" />}
                          {sortKey === col.key && sortDirection === 'desc' && <ArrowDownwardIcon className="superui-data-table__sort-icon" />}
                          {(sortKey !== col.key || sortDirection === 'none') && <SwapVertIcon className="superui-data-table__sort-icon" />}
                        </span>
                      </button>
                    ) : (
                      col.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="superui-data-table__tbody">
            {sortedData.length === 0 && !loading ? (
              <tr className="superui-data-table__tr">
                <td
                  className="superui-data-table__td superui-data-table__empty"
                  colSpan={columns.length}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedData.map((row, rowIndex) => (
                <tr key={rowIndex} className="superui-data-table__tr">
                  {columns.map((col) => (
                    <td key={col.key} className="superui-data-table__td">
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
        {loading && (
          <div className="superui-data-table__loading" aria-live="polite">
            <span className="superui-data-table__loading-text">{locale.datatable.loadingState}</span>
          </div>
        )}
      </div>
    </div>
  );
});

export { DataTable };
export default DataTable;
