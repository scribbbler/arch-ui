import React, { forwardRef, useRef } from 'react';
import { ArrowDownwardIcon } from '@superuikit/icons/ArrowDownwardIcon';
import { ArrowUpwardIcon } from '@superuikit/icons/ArrowUpwardIcon';
import { SwapVertIcon } from '@superuikit/icons/SwapVertIcon';
import { useLocale } from '../Locale';
import { Skeleton } from '../Skeleton';
import type { SortDirection } from '../table-data';
import { useScrollRegion } from '../table-scroll/useScrollRegion';
import { VisuallyHidden } from '../VisuallyHidden';
import './Table.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TableSize = 'sm' | 'md' | 'lg';

/** Which lines the table draws between its cells. */
export type TableLines = 'horizontal' | 'vertical' | 'grid' | 'none';

export interface TableProps extends Omit<React.TableHTMLAttributes<HTMLTableElement>, 'style'> {
  /** REQUIRED. Accessible description of the table rendered as a <caption>. */
  caption: string;
  /** When true, alternating body rows get a subtle background. */
  striped?: boolean;
  /** When true, all cells have visible borders. The same as lines="grid". */
  bordered?: boolean;
  /** Which lines to draw between cells. Defaults to 'horizontal', or 'grid' when bordered. */
  lines?: TableLines;
  /** Cell padding density. Defaults to 'md'. */
  size?: TableSize;
  /** The tallest the table gets, such as '320px'. After that it scrolls. */
  maxHeight?: string;
  /** Keeps the header in view while the rows scroll. Needs maxHeight, or a parent with a height. */
  isHeaderPinned?: boolean;
  /** Keeps the first column in view while the table scrolls sideways. */
  isFirstColumnPinned?: boolean;
  /** Tells people who use a screen reader that the rows are on their way. Pair it with TableLoadingRows. */
  isLoading?: boolean;
  /** Table content — use Thead, Tbody, Tfoot, Tr, Th, Td sub-components. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

export interface TableSectionProps extends Omit<React.HTMLAttributes<HTMLTableSectionElement>, 'style'> {
  children?: React.ReactNode;
  className?: string;
}

export interface TrProps extends Omit<React.HTMLAttributes<HTMLTableRowElement>, 'style'> {
  /** Shows the row as selected. A checkbox in the row must say so too. */
  isSelected?: boolean;
  /** Points out one row, such as the one that is open beside the table. Sets aria-current. */
  isMarked?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export interface ThProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** REQUIRED. Identifies the header cell scope. */
  scope: 'col' | 'row' | 'colgroup' | 'rowgroup';
  /** How the rows are sorted by this column. Use it with onSort. */
  sort?: SortDirection;
  /** Turns the header into a button. Called when people press it. */
  onSort?: () => void;
  /** One small control beside the words, such as a filter button. */
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export interface TdProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode;
  className?: string;
}

export interface TableSortButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'style' | 'type'> {
  /** How the rows are sorted now. Defaults to 'none'. */
  direction?: SortDirection;
}

export interface TableLoadingRowsProps {
  /** How many columns the table has. */
  columns: number;
  /** How many rows to show. Defaults to 3. */
  rows?: number;
  /** Replaces the built-in words. */
  labels?: Partial<TableLoadingRowsLabels>;
}

export interface TableLoadingRowsLabels {
  /** Read by screen readers. */
  loading: string;
}

export interface TableEmptyRowProps {
  /** How many columns the table has. */
  columns: number;
  /** Why there are no rows. Text, or an EmptyState. */
  children?: React.ReactNode;
  className?: string;
}

/* ─── Sub-components ─────────────────────────────────────────────────────────── */

/** Thead — renders the <thead> element. */
const Thead = forwardRef<HTMLTableSectionElement, TableSectionProps>(
  function Thead({ children, className, ...rest }, ref) {
    const classes = ['superui-thead', className].filter(Boolean).join(' ');
    return (
      <thead {...rest} ref={ref} className={classes}>
        {children}
      </thead>
    );
  }
);

/** Tbody — renders the <tbody> element. */
const Tbody = forwardRef<HTMLTableSectionElement, TableSectionProps>(
  function Tbody({ children, className, ...rest }, ref) {
    const classes = ['superui-tbody', className].filter(Boolean).join(' ');
    return (
      <tbody {...rest} ref={ref} className={classes}>
        {children}
      </tbody>
    );
  }
);

/** Tfoot — renders the <tfoot> element. */
const Tfoot = forwardRef<HTMLTableSectionElement, TableSectionProps>(
  function Tfoot({ children, className, ...rest }, ref) {
    const classes = ['superui-tfoot', className].filter(Boolean).join(' ');
    return (
      <tfoot {...rest} ref={ref} className={classes}>
        {children}
      </tfoot>
    );
  }
);

/** Tr — renders a <tr> element. */
const Tr = forwardRef<HTMLTableRowElement, TrProps>(function Tr(
  { children, className, isSelected = false, isMarked = false, ...rest },
  ref
) {
  const classes = [
    'superui-tr',
    isSelected && 'superui-tr--selected',
    isMarked && 'superui-tr--marked',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <tr aria-current={isMarked || undefined} {...rest} ref={ref} className={classes}>
      {children}
    </tr>
  );
});

const SORT_ICONS: Record<SortDirection, React.ReactNode> = {
  asc: <ArrowUpwardIcon />,
  desc: <ArrowDownwardIcon />,
  none: <SwapVertIcon />,
};

/** Words for aria-sort. Goes on the header cell, never on the button. */
const ARIA_SORT = { asc: 'ascending', desc: 'descending', none: undefined } as const;

/**
 * TableSortButton — the button in a header people can sort by. Th uses it by itself. Use it
 * in your own `<th aria-sort="ascending">`, such as one in TableSemantic.
 */
const TableSortButton = forwardRef<HTMLButtonElement, TableSortButtonProps>(function TableSortButton(
  { direction = 'none', children, className, ...rest },
  ref
) {
  const classes = ['superui-table-sort', className].filter(Boolean).join(' ');
  return (
    <button {...rest} ref={ref} type="button" className={classes}>
      {children}
      <span className="superui-table-sort__icon" aria-hidden="true">
        {SORT_ICONS[direction]}
      </span>
    </button>
  );
});

/** Th — renders a <th> header cell. Requires scope attribute. */
const Th = forwardRef<HTMLTableCellElement, ThProps>(function Th(
  { children, className, scope, sort = 'none', onSort, action, ...rest },
  ref
) {
  const classes = ['superui-th', onSort && 'superui-th--sortable', className].filter(Boolean).join(' ');
  const words = onSort ? (
    <TableSortButton direction={sort} onClick={onSort}>
      {children}
    </TableSortButton>
  ) : (
    children
  );
  return (
    <th ref={ref} scope={scope} className={classes} aria-sort={ARIA_SORT[sort]} {...rest}>
      {action ? (
        <div className="superui-th__content">
          {onSort ? words : <span>{words}</span>}
          <span className="superui-th__action">{action}</span>
        </div>
      ) : (
        words
      )}
    </th>
  );
});

/** Td — renders a <td> data cell. */
const Td = forwardRef<HTMLTableCellElement, TdProps>(function Td(
  { children, className, ...rest },
  ref
) {
  const classes = ['superui-td', className].filter(Boolean).join(' ');
  return (
    <td ref={ref} className={classes} {...rest}>
      {children}
    </td>
  );
});

/** TableLoadingRows — placeholder rows while the real ones load. Goes in Tbody. */
function TableLoadingRows({ columns, rows = 3, labels }: TableLoadingRowsProps) {
  const locale = useLocale();
  const { loading } = { loading: locale.datatable.loadingState, ...labels };
  return Array.from({ length: rows }, (_, row) => (
    /* Only the first row says something. The others would be read as empty cells. */
    <tr key={row} className="superui-tr superui-tr--placeholder" aria-hidden={row > 0 || undefined}>
      {Array.from({ length: columns }, (_, column) => (
        <td key={column} className="superui-td">
          {row === 0 && column === 0 && <VisuallyHidden>{loading}</VisuallyHidden>}
          <Skeleton />
        </td>
      ))}
    </tr>
  ));
}

/** TableEmptyRow — one row over all columns that says why there are no others. Goes in Tbody. */
const TableEmptyRow = forwardRef<HTMLTableRowElement, TableEmptyRowProps>(function TableEmptyRow(
  { columns, children, className },
  ref
) {
  const classes = ['superui-tr', 'superui-tr--placeholder', className].filter(Boolean).join(' ');
  return (
    <tr ref={ref} className={classes}>
      <td className="superui-td superui-table__empty-message" colSpan={columns}>
        {children}
      </td>
    </tr>
  );
});

/* ─── Table ──────────────────────────────────────────────────────────────────── */

/**
 * Table
 *
 * A semantic, accessible data table. Always provide a caption. Use Thead,
 * Tbody, Tfoot, Tr, Th, and Td sub-components for structure.
 *
 * @example
 * <Table caption="Monthly sales" striped>
 *   <Thead>
 *     <Tr>
 *       <Th scope="col">Month</Th>
 *       <Th scope="col">Revenue</Th>
 *     </Tr>
 *   </Thead>
 *   <Tbody>
 *     <Tr>
 *       <Td>January</Td>
 *       <Td>$12,000</Td>
 *     </Tr>
 *   </Tbody>
 * </Table>
 */
const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  {
    caption,
    striped = false,
    bordered = false,
    lines = bordered ? 'grid' : 'horizontal',
    size = 'md',
    maxHeight,
    isHeaderPinned = false,
    isFirstColumnPinned = false,
    isLoading = false,
    children,
    className,
    ...rest
  },
  ref
) {
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRegion = useScrollRegion(frameRef);

  const classes = [
    'superui-table',
    `superui-table--${size}`,
    striped && 'superui-table--striped',
    lines === 'grid' && 'superui-table--bordered',
    lines === 'vertical' && 'superui-table--vertical',
    lines === 'none' && 'superui-table--no-lines',
    isHeaderPinned && 'superui-table--pinned-header',
    isFirstColumnPinned && 'superui-table--pinned-column',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const frameClasses = ['superui-table-wrapper', maxHeight && 'superui-table-wrapper--limited'].filter(Boolean).join(' ');
  const frameStyle = maxHeight ? ({ '--superui-table-max-height': maxHeight } as React.CSSProperties) : undefined;

  return (
    <div ref={frameRef} className={frameClasses} style={frameStyle} {...scrollRegion}>
      <table aria-busy={isLoading || undefined} {...rest} ref={ref} className={classes}>
        <caption className="superui-table__caption">{caption}</caption>
        {children}
      </table>
    </div>
  );
});

export { Table, Thead, Tbody, Tfoot, Tr, Th, Td, TableSortButton, TableLoadingRows, TableEmptyRow };
export default Table;
