import React, { createContext, forwardRef, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { TableSortButton } from '../Table';
import type { SortDirection } from '../table-data';
import { getNextCell } from './cellNavigation';
import './TableGrid.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TableGridSize = 'small' | 'medium' | 'large';

/** Which lines the table draws between its cells. */
export type TableGridLines = 'horizontal' | 'vertical' | 'grid' | 'none';

export interface TableGridProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'role' | 'style'> {
  /** REQUIRED. CSS grid-template-columns value, e.g. '1fr 2fr 1fr'. */
  columns: string;
  /** Use 'table' for facts people read, and 'grid' for cells people edit. Defaults to 'grid'. */
  role?: 'grid' | 'table';
  /** Moves between cells with the arrow keys. Only for cells people edit. Needs TableGridRow. */
  hasCellNavigation?: boolean;
  /** Cell padding density. Defaults to 'small'. */
  size?: TableGridSize;
  /** Which lines to draw between cells. Defaults to 'horizontal'. */
  lines?: TableGridLines;
  /** The tallest the table gets, such as '320px'. After that it scrolls. */
  maxHeight?: string;
  /** Keeps the header in view while the rows scroll. Needs maxHeight. */
  isHeaderPinned?: boolean;
  /** Grid content — use TableGridRow, TableGridHeader and TableGridCell. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

interface SpanProps {
  /** How many columns the cell covers. */
  colSpan?: number;
  /** How many rows the cell covers. */
  rowSpan?: number;
}

export type TableGridRowProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'role' | 'style'>;

export interface TableGridCellProps extends SpanProps, Omit<React.HTMLAttributes<HTMLDivElement>, 'role' | 'style'> {
  children?: React.ReactNode;
  className?: string;
}

export interface TableGridHeaderProps
  extends SpanProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'role' | 'style'> {
  /** How the rows are sorted by this column. Use it with onSort. */
  sort?: SortDirection;
  /** Turns the header into a button. Called when people press it. */
  onSort?: () => void;
  children?: React.ReactNode;
  className?: string;
}

/* ─── Context ────────────────────────────────────────────────────────────────── */

const TableGridContext = createContext<{ role: 'grid' | 'table'; hasCellNavigation: boolean }>({
  role: 'grid',
  hasCellNavigation: false,
});

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** A cell over several columns or rows says so in its styles and to screen readers. */
function getSpanProps({ colSpan = 1, rowSpan = 1 }: SpanProps) {
  if (colSpan <= 1 && rowSpan <= 1) return {};
  return {
    'aria-colspan': colSpan > 1 ? colSpan : undefined,
    'aria-rowspan': rowSpan > 1 ? rowSpan : undefined,
    style: {
      '--superui-table-grid-col-span': colSpan,
      '--superui-table-grid-row-span': rowSpan,
    } as React.CSSProperties,
  };
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending', none: undefined } as const;

/* ─── Sub-components ─────────────────────────────────────────────────────────── */

/** TableGridRow — groups the cells of one row for screen readers. It draws nothing itself. */
const TableGridRow = forwardRef<HTMLDivElement, TableGridRowProps>(function TableGridRow(
  { children, className, ...rest },
  ref
) {
  const classes = ['superui-table-grid__row', className].filter(Boolean).join(' ');
  return (
    <div {...rest} ref={ref} className={classes} role="row">
      {children}
    </div>
  );
});

/** TableGridHeader — renders a column header cell within the grid layout. */
const TableGridHeader = forwardRef<HTMLDivElement, TableGridHeaderProps>(
  function TableGridHeader({ children, className, sort = 'none', onSort, colSpan, rowSpan, ...rest }, ref) {
    const { hasCellNavigation } = useContext(TableGridContext);
    const span = getSpanProps({ colSpan, rowSpan });
    const classes = [
      'superui-table-grid__header',
      onSort && 'superui-table-grid__header--sortable',
      span.style && 'superui-table-grid__cell--span',
      className,
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <div
        tabIndex={hasCellNavigation ? -1 : undefined}
        aria-sort={ARIA_SORT[sort]}
        {...rest}
        {...span}
        ref={ref}
        className={classes}
        role="columnheader"
      >
        {onSort ? (
          <TableSortButton direction={sort} onClick={onSort}>
            {children}
          </TableSortButton>
        ) : (
          children
        )}
      </div>
    );
  }
);

/** TableGridCell — renders a data cell within the grid layout. */
const TableGridCell = forwardRef<HTMLDivElement, TableGridCellProps>(
  function TableGridCell({ children, className, colSpan, rowSpan, ...rest }, ref) {
    const { role, hasCellNavigation } = useContext(TableGridContext);
    const span = getSpanProps({ colSpan, rowSpan });
    const classes = ['superui-table-grid__cell', span.style && 'superui-table-grid__cell--span', className]
      .filter(Boolean)
      .join(' ');
    return (
      <div
        tabIndex={hasCellNavigation ? -1 : undefined}
        {...rest}
        {...span}
        ref={ref}
        className={classes}
        role={role === 'table' ? 'cell' : 'gridcell'}
      >
        {children}
      </div>
    );
  }
);

/* ─── TableGrid ──────────────────────────────────────────────────────────────── */

const CELLS = '[role="columnheader"], [role="gridcell"], [role="cell"]';

/**
 * TableGrid
 *
 * A CSS Grid-based table layout for complex data display.
 *
 * @example
 * <TableGrid columns="1fr 2fr 1fr" role="table" aria-label="Projects">
 *   <TableGridRow>
 *     <TableGridHeader>Name</TableGridHeader>
 *     <TableGridHeader>Description</TableGridHeader>
 *     <TableGridHeader>Status</TableGridHeader>
 *   </TableGridRow>
 *   <TableGridRow>
 *     <TableGridCell>Website</TableGridCell>
 *     <TableGridCell>A pale green that pools in carved lines</TableGridCell>
 *     <TableGridCell>In stock</TableGridCell>
 *   </TableGridRow>
 * </TableGrid>
 */
const TableGrid = forwardRef<HTMLDivElement, TableGridProps>(function TableGrid(
  {
    columns,
    role = 'grid',
    hasCellNavigation = false,
    size = 'small',
    lines = 'horizontal',
    maxHeight,
    isHeaderPinned = false,
    children,
    className,
    onKeyDown,
    onFocus,
    ...rest
  },
  ref
) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isScrollable, setIsScrollable] = useState(false);

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      gridRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  /* Without arrow keys, people scroll the table itself. */
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof ResizeObserver === 'undefined') return undefined;
    const update = () =>
      setIsScrollable(
        grid.scrollWidth > grid.clientWidth || (Boolean(maxHeight) && grid.scrollHeight > grid.clientHeight)
      );
    const observer = new ResizeObserver(update);
    observer.observe(grid);
    grid.querySelectorAll(CELLS).forEach((cell) => observer.observe(cell));
    return () => observer.disconnect();
  }, [maxHeight, columns, children]);

  /* One cell can be reached with Tab: the last one people were in, or the first. */
  const getOwnCells = () =>
    Array.from(gridRef.current?.querySelectorAll<HTMLElement>(CELLS) ?? []).filter(
      (cell) => cell.closest('.superui-table-grid') === gridRef.current
    );

  useEffect(() => {
    if (!hasCellNavigation) return;
    const cells = getOwnCells();
    if (cells.length && !cells.some((cell) => cell.tabIndex === 0)) cells[0].tabIndex = 0;
  });

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
    if (!hasCellNavigation) return;
    const cells = getOwnCells();
    const current = cells.find((cell) => cell.contains(event.target));
    if (current) cells.forEach((cell) => (cell.tabIndex = cell === current ? 0 : -1));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!hasCellNavigation || event.defaultPrevented || !gridRef.current) return;
    const next = getNextCell(event, gridRef.current);
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  const classes = [
    'superui-table-grid',
    `superui-table-grid--${size}`,
    lines !== 'horizontal' && `superui-table-grid--lines-${lines}`,
    maxHeight && 'superui-table-grid--limited',
    isHeaderPinned && 'superui-table-grid--pinned-header',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const style = {
    '--superui-table-grid-columns': columns,
    ...(maxHeight && { '--superui-table-grid-max-height': maxHeight }),
  } as React.CSSProperties;

  return (
    <TableGridContext.Provider value={{ role, hasCellNavigation }}>
      <div
        tabIndex={isScrollable && !hasCellNavigation ? 0 : undefined}
        {...rest}
        ref={setRef}
        className={classes}
        role={role}
        style={style}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </TableGridContext.Provider>
  );
});

export { TableGrid, TableGridRow, TableGridHeader, TableGridCell };
export default TableGrid;
