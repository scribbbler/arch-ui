import React, { forwardRef } from 'react';
import './Skeleton.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type SkeletonVariant = 'text' | 'circular' | 'rectangular';

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Shape of the placeholder. Defaults to 'text'. */
  variant?: SkeletonVariant;
  /** Inline size override. Accepts any CSS value e.g. '100%' or '200px'. */
  width?: string;
  /** Block size override. Accepts any CSS value. For circular variant, matches width when omitted. */
  height?: string;
  /** Shows this many lines of text. The last one is shorter, like the end of a paragraph. */
  rows?: number;
  /** Takes all the space of the element around it, in both directions. */
  fillSpace?: boolean;
  /** Whether to show the shimmer animation. Defaults to true. Has no effect when prefers-reduced-motion is set. */
  animated?: boolean;
  /** Additional CSS class names applied to the root element. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Skeleton
 *
 * A decorative placeholder shown while content is loading.
 * Always aria-hidden. Put it in a SkeletonGroup, which tells screen readers
 * that something is loading.
 *
 * @example
 * <Skeleton rows={3} />
 * <Skeleton variant="circular" width="40px" height="40px" />
 * <Skeleton variant="rectangular" width="100%" height="120px" />
 */
const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  {
    variant = 'text',
    width,
    height,
    rows = 1,
    fillSpace = false,
    animated = true,
    className,
    style,
    ...rest
  },
  ref
) {
  const hasRows = variant === 'text' && rows > 1;

  const classes = [
    'superui-skeleton',
    hasRows ? 'superui-skeleton--rows' : `superui-skeleton--${variant}`,
    fillSpace ? 'superui-skeleton--fill' : '',
    animated && !hasRows ? 'superui-skeleton--animated' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // Build inline dimensions — only set when the caller provides explicit values.
  // For circular, if only width is given we mirror it to height to keep it square.
  const resolvedHeight =
    variant === 'circular' && height === undefined && width !== undefined
      ? width
      : height;

  const dimensionStyle: React.CSSProperties = {};
  if (width !== undefined) dimensionStyle.inlineSize = width;
  if (resolvedHeight !== undefined) dimensionStyle.blockSize = resolvedHeight;

  const mergedStyle =
    Object.keys(dimensionStyle).length > 0
      ? { ...dimensionStyle, ...style }
      : style;

  return (
    <span
      {...rest}
      ref={ref}
      aria-hidden="true"
      className={classes}
      style={mergedStyle}
    >
      {hasRows &&
        Array.from({ length: rows }, (_, index) => (
          <span
            key={index}
            className={`superui-skeleton__row${animated ? ' superui-skeleton__row--animated' : ''}`}
          />
        ))}
    </span>
  );
});

export { Skeleton };
export default Skeleton;
