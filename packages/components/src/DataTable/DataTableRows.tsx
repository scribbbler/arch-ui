import React, { memo, useRef, type RefObject } from 'react';
import { Checkbox } from '../Checkbox';
import { splitBySearch, type RowId, type TableData, type TableEntry } from '../table-data';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWindowing, type ColumnPart, type ColumnWindowing, type WindowItemProps } from '../windowing';
import type { DataTableColumn } from './DataTable';
import type { ColumnWidths } from './useColumnWidths';

/* Not part of the public API. */

/** Keys for the two columns that hold no data. */
export const SELECTION_KEY = 'superui-selection';
export const ACTIONS_KEY = 'superui-actions';

/** How tall a row with one line is, by size. Only a first guess: rows are measured. */
const ROW_HEIGHTS = { small: 37, medium: 45, large: 53 };

export type RowSize = keyof typeof ROW_HEIGHTS;

/** Class and variables for a cell that stays in view. */
export function getPinProps(key: string, offsets: ColumnWidths) {
  if (!(key in offsets)) return { className: '', style: undefined };
  const keys = Object.keys(offsets);
  const isLast = keys[keys.length - 1] === key;
  return {
    className: `superui-data-table__cell--pinned${isLast ? ' superui-data-table__cell--pinned-last' : ''}`,
    style: { '--superui-data-table-inset': `${offsets[key]}px` } as React.CSSProperties,
  };
}

export const getAlignClass = <Row,>({ align, type }: DataTableColumn<Row>) => {
  const side = align ?? (type === 'number' ? 'end' : 'start');
  return side === 'start' ? '' : `superui-data-table__cell--${side}`;
};

const join = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');

/* ─── Row ────────────────────────────────────────────────────────────────────── */

interface SharedRowProps<Row> {
  columns: DataTableColumn<Row>[];
  columnParts: ColumnPart[];
  /** Set when not all columns are drawn. */
  getCellProps?: ColumnWindowing['getCellProps'];
  offsets: ColumnWidths;
  getCellText: TableData<Row>['getCellText'];
  getRowName: (row: Row) => string;
  /** The column that keeps room for the name. None when the app gives it a width. */
  nameKey?: string;
  selectRow: (row: string) => string;
  canSelectRow?: (row: Row) => boolean;
  onToggle?: (id: RowId) => void;
  renderActions?: (row: Row) => React.ReactNode;
  search: string;
}

interface RowProps<Row> extends SharedRowProps<Row> {
  entry: TableEntry<Row>;
  isSelected: boolean;
  isMarked: boolean;
  isEven: boolean;
  /** Its place, when not all rows are drawn. */
  place?: number;
  windowIndex?: number;
}

function DataTableRow<Row>({
  entry,
  columns,
  columnParts,
  getCellProps,
  offsets,
  getCellText,
  getRowName,
  nameKey,
  selectRow,
  canSelectRow,
  onToggle,
  renderActions,
  search,
  isSelected,
  isMarked,
  isEven,
  place,
  windowIndex,
}: RowProps<Row>) {
  const { row, id } = entry;

  const getContent = (column: DataTableColumn<Row>) => {
    const raw = column.getValue ? column.getValue(row) : (row as Record<string, unknown>)[column.key];
    if (column.render) return column.render(raw, row);
    const isText = column.type || column.format || column.getValue;
    /* Without a type, a cell shows what is in the data. That can be an element too. */
    if (!isText && typeof raw !== 'string') return raw as React.ReactNode;
    const text = isText ? getCellText(row, column) : (raw as string);
    if (!search || column.isSearchable === false) return text;
    const parts = splitBySearch(text, search);
    if (!parts.some(({ isMatch }) => isMatch)) return text;
    return parts.map((part, index) =>
      part.isMatch ? (
        <mark key={index} className="superui-data-table__match">
          {part.text}
        </mark>
      ) : (
        part.text
      )
    );
  };

  const selectionPin = getPinProps(SELECTION_KEY, offsets);
  return (
    <tr
      className={join(
        'superui-data-table__tr',
        isSelected && 'superui-data-table__tr--selected',
        isMarked && 'superui-data-table__tr--marked',
        isEven && 'superui-data-table__tr--even'
      )}
      aria-current={isMarked || undefined}
      aria-rowindex={place}
      data-window-index={windowIndex}
    >
      {onToggle && (
        <td className={join('superui-data-table__td superui-data-table__selection', selectionPin.className)} style={selectionPin.style}>
          <Checkbox className="superui-data-table__checkbox" checked={isSelected} disabled={canSelectRow && !canSelectRow(row)} onChange={() => onToggle(id)}>
            <VisuallyHidden>{selectRow(getRowName(row))}</VisuallyHidden>
          </Checkbox>
        </td>
      )}
      {columnParts.map((part) => {
        if (part.type === 'gap') return <td key={part.key} colSpan={part.count} className="superui-data-table__td" aria-hidden="true" />;
        const column = columns[part.index];
        const pin = getPinProps(column.key, offsets);
        const props = {
          ...getCellProps?.(part.index),
          className: join(
            'superui-data-table__td',
            getAlignClass(column),
            (column.type === 'number' || column.type === 'date') && 'superui-data-table__cell--one-line',
            pin.className
          ),
          style: pin.style,
        };
        const content = (
          <>
            {getContent(column)}
            {column.key === nameKey && (
              <span className="superui-data-table__name-room" data-name={getRowName(row)} aria-hidden="true" />
            )}
          </>
        );
        return column.isRowHeader ? (
          <th key={column.key} {...props} scope="row">
            {content}
          </th>
        ) : (
          <td key={column.key} {...props}>
            {content}
          </td>
        );
      })}
      {renderActions && (
        <td className="superui-data-table__td superui-data-table__actions">
          <div className="superui-data-table__actions-content">{renderActions(row)}</div>
        </td>
      )}
    </tr>
  );
}

/* memo forgets that the function is generic. */
const MemoRow = memo(DataTableRow) as typeof DataTableRow;

/* ─── Rows ───────────────────────────────────────────────────────────────────── */

interface DataTableRowsProps<Row> extends Omit<SharedRowProps<Row>, 'columnParts' | 'getCellProps'> {
  columnWindow: ColumnWindowing;
  entries: TableEntry<Row>[];
  isSelected: (id: RowId) => boolean;
  markedRowId?: RowId;
  frameRef: RefObject<HTMLDivElement | null>;
  size: RowSize;
  isWindowed: boolean;
  /** Rows on the pages before this one. */
  rowsBefore: number;
  /** Whether to say which place each row has. */
  hasPlaces: boolean;
  columnCount: number;
  /** Goes above the rows, such as a message. */
  children?: React.ReactNode;
}

/** The rows people see. It redraws while they scroll, so the rest of the table doesn't have to. */
export function DataTableRows<Row>({
  entries,
  isSelected,
  markedRowId,
  frameRef,
  size,
  isWindowed,
  rowsBefore,
  hasPlaces,
  columnCount,
  columnWindow,
  children,
  ...shared
}: DataTableRowsProps<Row>) {
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const { parts, getItemProps } = useWindowing({
    count: entries.length,
    scrollRef: frameRef,
    listRef: bodyRef,
    itemSize: ROW_HEIGHTS[size],
    hasChangingSizes: true,
    getItemKey: (index) => entries[index]?.id ?? index,
    headerRows: rowsBefore + 1,
    isDisabled: !isWindowed,
  });

  return (
    <tbody ref={bodyRef} className="superui-data-table__tbody">
      {children}
      {parts.map((part) => {
        if (part.type === 'gap') {
          return (
            <tr
              key={part.key}
              className="superui-data-table__gap"
              aria-hidden="true"
              style={{ '--superui-data-table-gap': `${part.size}px` } as React.CSSProperties}
            >
              <td colSpan={columnCount} />
            </tr>
          );
        }
        const entry = entries[part.index];
        const item: Partial<WindowItemProps> = getItemProps(part.index);
        return (
          <MemoRow
            key={part.key}
            {...shared}
            columnParts={columnWindow.parts}
            getCellProps={columnWindow.isDrawingAll ? undefined : columnWindow.getCellProps}
            entry={entry}
            isSelected={isSelected(entry.id)}
            isMarked={markedRowId !== undefined && entry.id === markedRowId}
            isEven={part.index % 2 === 1}
            place={hasPlaces ? item['aria-rowindex'] : undefined}
            windowIndex={isWindowed ? part.index : undefined}
          />
        );
      })}
    </tbody>
  );
}
