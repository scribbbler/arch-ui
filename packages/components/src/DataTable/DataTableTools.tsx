import React, { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { FilterListIcon } from '@superuikit/icons/FilterListIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Button } from '../Button';
import { Input } from '../Input';
import { Tag } from '../Tag';
import type { RowId, TableData } from '../table-data';
import type { DataTableColumn } from './DataTable';
import type { DataTableLabels } from './DataTable.labels';
import { DataTableFilters, describeFilter } from './DataTableFilters';

/* Not part of the public API. */

/** What an action needs to know about the rows people selected. */
export interface DataTableSelection<Row> {
  selectedIds: RowId[];
  /** With isServerDriven, only the rows on this page are here. */
  selectedRows: Row[];
  clearSelection: () => void;
}

interface DataTableToolsProps<Row> {
  table: TableData<Row>;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  labels: DataTableLabels;
  isSearchable: boolean;
  isServerDriven: boolean;
  isLoading: boolean;
  renderBulkActions?: (selection: DataTableSelection<Row>) => React.ReactNode;
  /** Where focus goes when the bar with actions is gone. */
  frameRef: RefObject<HTMLElement | null>;
}

/** What is above the table: search, filters, and either how many rows there are or what is selected. */
export function DataTableTools<Row>({
  table,
  columns,
  rows,
  labels,
  isSearchable,
  isServerDriven,
  isLoading,
  renderBulkActions,
  frameRef,
}: DataTableToolsProps<Row>) {
  const { counts, filters, clearSelection } = table;
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const filterColumns = columns.filter(({ isFilterable }) => isFilterable);
  const tags = columns.filter(({ key }) => filters[key]);

  /* When what people pressed goes away, focus would be lost. */
  const focusTools = () => (filterButtonRef.current ?? searchRef.current)?.focus();

  const hasFocusInBar = useRef(false);
  const hasSelection = counts.selected > 0;
  useEffect(() => {
    if (hasSelection || !hasFocusInBar.current) return;
    hasFocusInBar.current = false;
    if (document.activeElement === document.body) {
      frameRef.current?.querySelector<HTMLElement>('thead input')?.focus();
    }
  }, [hasSelection, frameRef]);

  const canSelectMore =
    !isServerDriven && table.visibleSelection === 'all' && table.pageCount > 1 && counts.selected < counts.matching;

  return (
    <div className="superui-data-table__tools">
      {(isSearchable || filterColumns.length > 0) && (
        <div className="superui-data-table__toolbar">
          {isSearchable && (
            <Input
              ref={searchRef}
              type="search"
              size="small"
              className="superui-data-table__search"
              leftElement={<SearchIcon />}
              clearable
              aria-label={labels.search}
              placeholder={labels.search}
              value={table.search}
              onChange={(event) => table.setSearch(event.target.value)}
            />
          )}
          {filterColumns.length > 0 && (
            <Button
              ref={filterButtonRef}
              kind="secondary"
              size="small"
              startEnhancer={<FilterListIcon />}
              aria-expanded={isOpen}
              aria-controls={isOpen ? panelId : undefined}
              onClick={() => setIsOpen(!isOpen)}
            >
              {labels.filters(tags.length)}
            </Button>
          )}
        </div>
      )}
      {isOpen && (
        <DataTableFilters
          id={panelId}
          columns={filterColumns}
          table={table}
          rows={rows}
          isServerDriven={isServerDriven}
          labels={labels}
          onClose={() => {
            setIsOpen(false);
            focusTools();
          }}
        />
      )}
      {tags.length > 0 && (
        <div className="superui-data-table__tags">
          {tags.map((column) => (
            <Tag
              key={column.key}
              onRemove={() => {
                table.setFilter(column.key, null);
                focusTools();
              }}
            >
              {labels.filter(column.title, describeFilter(filters[column.key], column, labels, table.locale))}
            </Tag>
          ))}
          <Button
            kind="tertiary"
            size="xsmall"
            onClick={() => {
              table.clearNarrowing();
              focusTools();
            }}
          >
            {labels.clearAll}
          </Button>
        </div>
      )}
      {/* Both have the same height, so the rows stay where they are. */}
      {hasSelection ? (
        <div
          role="group"
          aria-label={labels.selectionBar}
          className="superui-data-table__bar superui-data-table__bar--selection"
          onFocus={() => {
            hasFocusInBar.current = true;
          }}
          onBlur={() => {
            hasFocusInBar.current = false;
          }}
        >
          <span className="superui-data-table__count">{labels.selected(counts.selected, counts.selectedHidden)}</span>
          {canSelectMore && (
            <Button kind="tertiary" size="xsmall" onClick={table.selectMatching}>
              {labels.selectAll(counts.matching)}
            </Button>
          )}
          <Button kind="tertiary" size="xsmall" onClick={clearSelection}>
            {labels.clearSelection}
          </Button>
          {renderBulkActions && (
            <div className="superui-data-table__bulk-actions">
              {renderBulkActions({
                selectedIds: table.selectedIds,
                selectedRows: table.selectedRows,
                clearSelection,
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="superui-data-table__bar">
          <span className="superui-data-table__count">
            {/* Before the first rows are here, there is nothing to count. */}
            {isLoading && !counts.total ? null : labels.rows(counts.matching, counts.total)}
          </span>
        </div>
      )}
    </div>
  );
}
