import React, { forwardRef, useRef } from 'react';
import { useScrollRegion } from '../table-scroll/useScrollRegion';
import './TableSemantic.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TableSemanticSize = 'compact' | 'default' | 'spacious';

/** Which lines the table draws between its cells. */
export type TableSemanticLines = 'horizontal' | 'vertical' | 'grid' | 'none';

export interface TableSemanticProps extends Omit<React.TableHTMLAttributes<HTMLTableElement>, 'style'> {
  /** Table content using native HTML table elements (thead, tbody, tr, th, td). */
  children?: React.ReactNode;
  /** When true, alternating rows receive a subtle background. */
  striped?: boolean;
  /** When true, rows highlight on hover. */
  hoverable?: boolean;
  /** Controls cell padding density. Defaults to 'default'. */
  size?: TableSemanticSize;
  /** Which lines to draw between cells. Defaults to 'horizontal'. */
  lines?: TableSemanticLines;
  /** The tallest the table gets, such as '320px'. After that it scrolls, and the header stays in view. */
  maxHeight?: string;
  /** Additional CSS class names. */
  className?: string;
}

const LINE_CLASSES: Record<TableSemanticLines, string | false> = {
  horizontal: false,
  vertical: 'superui-table-semantic--vertical',
  grid: 'superui-table-semantic--grid',
  none: 'superui-table-semantic--clean',
};

/* ─── TableSemantic ──────────────────────────────────────────────────────────── */

/**
 * TableSemantic
 *
 * A simple semantic HTML table wrapper with consistent styling.
 *
 * @example
 * <TableSemantic striped hoverable size="compact">
 *   <thead>
 *     <tr>
 *       <th scope="col">Name</th>
 *       <th scope="col">Role</th>
 *     </tr>
 *   </thead>
 *   <tbody>
 *     <tr>
 *       <td>Alice</td>
 *       <td>Engineer</td>
 *     </tr>
 *   </tbody>
 * </TableSemantic>
 */
const TableSemantic = forwardRef<HTMLTableElement, TableSemanticProps>(
  function TableSemantic(
    {
      children,
      striped = false,
      hoverable = false,
      size = 'default',
      lines = 'horizontal',
      maxHeight,
      className,
      ...rest
    },
    ref
  ) {
    const frameRef = useRef<HTMLDivElement>(null);
    const scrollRegion = useScrollRegion(frameRef);
    const classes = [
      'superui-table-semantic',
      `superui-table-semantic--${size}`,
      striped && 'superui-table-semantic--striped',
      hoverable && 'superui-table-semantic--hoverable',
      LINE_CLASSES[lines],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const frameClasses = ['superui-table-semantic__wrapper', maxHeight && 'superui-table-semantic__wrapper--limited']
      .filter(Boolean)
      .join(' ');
    const frameStyle = maxHeight
      ? ({ '--superui-table-semantic-max-height': maxHeight } as React.CSSProperties)
      : undefined;

    return (
      <div ref={frameRef} className={frameClasses} style={frameStyle} {...scrollRegion}>
        <table {...rest} ref={ref} className={classes}>
          {children}
        </table>
      </div>
    );
  }
);

export { TableSemantic };
export default TableSemantic;
