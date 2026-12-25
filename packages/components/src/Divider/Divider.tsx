import React, { forwardRef } from 'react';
import './Divider.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type DividerOrientation = 'horizontal' | 'vertical';

export interface DividerProps extends Omit<React.HTMLAttributes<HTMLElement>, 'label'> {
  /** Orientation of the separator. Defaults to 'horizontal'. */
  orientation?: DividerOrientation;
  /** 'thin' (1px) between rows, 'thick' (4px) between big parts of a page. Defaults to 'thin'. */
  weight?: 'thin' | 'thick';
  /**
   * Hides the line from screen readers. Use it when headings or space already show where a new
   * part starts. A `label` is still read, as text. Defaults to false.
   */
  isDecorative?: boolean;
  /**
   * Optional label centred along the divider.
   * Only renders when orientation is 'horizontal'.
   */
  label?: string;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Divider
 *
 * A semantic separator between sections or inline content.
 * Pass `label` to display text centred along a horizontal divider.
 *
 * @example
 * <Divider />
 * <Divider orientation="vertical" />
 * <Divider label="or" />
 */
const Divider = forwardRef<HTMLElement, DividerProps>(function Divider(
  {
    orientation = 'horizontal',
    weight = 'thin',
    isDecorative = false,
    label,
    className,
    ...rest
  },
  ref
) {
  const hasLabel = orientation === 'horizontal' && Boolean(label);

  if (hasLabel) {
    const classes = [
      'superui-divider',
      'superui-divider--horizontal',
      'superui-divider--with-label',
      weight === 'thick' && 'superui-divider--module',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        ref={ref as any}
        className={classes}
        role={isDecorative ? undefined : 'separator'}
        aria-orientation={isDecorative ? undefined : 'horizontal'}
        {...rest}
      >
        <span className="superui-divider__line" aria-hidden="true" />
        <span className="superui-divider__label">{label}</span>
        <span className="superui-divider__line" aria-hidden="true" />
      </div>
    );
  }

  const classes = [
    'superui-divider',
    `superui-divider--${orientation}`,
    weight === 'thick' && 'superui-divider--module',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <hr
      ref={ref as any}
      className={classes}
      role={isDecorative ? 'presentation' : 'separator'}
      aria-orientation={isDecorative ? undefined : orientation}
      {...rest}
    />
  );
});

export { Divider };
export default Divider;
