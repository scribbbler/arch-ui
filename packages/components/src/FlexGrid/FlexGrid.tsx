import React, { forwardRef } from 'react';
import { asIs, createLayoutVars, tokenVar, type Responsive } from '../responsive/responsive';
import './FlexGrid.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface FlexGridProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'className'> {
  /** How many items next to each other. Then any children work, and `span` does nothing. */
  columns?: Responsive<number>;
  /**
   * Spacing token for the space between items, in both directions, and none around them.
   * With `columns`, defaults to 16px.
   */
  gap?: Responsive<string>;
  /** Stretches the items in the last row, so no space is left. Needs `columns`. */
  isLastRowFilled?: boolean;
  /** The items. Without `columns`, each is a FlexGridItem. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

export interface FlexGridItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'className'> {
  /** Column span from 1 to 12. Defaults to 12 (full width). */
  span?: Responsive<number>;
  /** Content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── FlexGridItem ───────────────────────────────────────────────────────────── */

/**
 * FlexGridItem
 *
 * A single cell within the FlexGrid. The span prop (1–12) controls width
 * as a fraction of 12 columns.
 */
const FlexGridItem = forwardRef<HTMLDivElement, FlexGridItemProps>(
  function FlexGridItem({ span = 12, children, className, style, ...rest }, ref) {
    const vars = createLayoutVars();
    vars.set('--superui-flex-grid-item-span', span, asIs, '12');

    return (
      <div {...rest} ref={ref} className={vars.className('superui-flex-grid__item', className)} style={vars.style(style)}>
        {children}
      </div>
    );
  },
);

FlexGridItem.displayName = 'FlexGridItem';

/* ─── FlexGrid ───────────────────────────────────────────────────────────────── */

/**
 * FlexGrid
 *
 * A flexbox-based responsive grid using a 12-column model.
 *
 * @example
 * <FlexGrid>
 *   <FlexGridItem span={6}>Left half</FlexGridItem>
 *   <FlexGridItem span={6}>Right half</FlexGridItem>
 * </FlexGrid>
 *
 * @example
 * <FlexGrid>
 *   <FlexGridItem span={4}>Third</FlexGridItem>
 *   <FlexGridItem span={4}>Third</FlexGridItem>
 *   <FlexGridItem span={4}>Third</FlexGridItem>
 * </FlexGrid>
 *
 * @example
 * <FlexGrid columns={{ base: 1, medium: 2, xlarge: 4 }}>
 *   {classes.map((item) => <ClassCard key={item.id} {...item} />)}
 * </FlexGrid>
 */
const FlexGrid = forwardRef<HTMLDivElement, FlexGridProps>(
  function FlexGrid({ columns, gap, isLastRowFilled = false, children, className, style, ...rest }, ref) {
    const vars = createLayoutVars();
    vars.set('--superui-flex-grid-columns', columns, asIs, '1');
    vars.set('--superui-flex-grid-gap', gap, tokenVar, '0px');
    const hasColumns = columns !== undefined;
    const classes = vars.className(
      'superui-flex-grid',
      (hasColumns || gap !== undefined) && 'superui-flex-grid--even',
      hasColumns && 'superui-flex-grid--columns',
      hasColumns && isLastRowFilled && 'superui-flex-grid--filled',
      className
    );

    return (
      <div {...rest} ref={ref} className={classes} style={vars.style(style)}>
        {children}
      </div>
    );
  },
);

FlexGrid.displayName = 'FlexGrid';

export { FlexGrid, FlexGridItem };
export default FlexGrid;
