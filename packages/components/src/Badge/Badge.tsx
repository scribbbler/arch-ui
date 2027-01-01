import React, { forwardRef } from 'react';
import { VisuallyHidden } from '../VisuallyHidden';
import './Badge.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type BadgeSize = 'small' | 'medium';
/** 'top', 'bottom', 'left' and 'right' are the middle of that edge. Left and right swap from right to left. */
export type BadgePlacement =
  | 'topRight'
  | 'topLeft'
  | 'bottomRight'
  | 'bottomLeft'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right';

export type BadgeEmphasis = 'soft' | 'strong';

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'content'> {
  /** Colour palette variant. Defaults to 'neutral'. */
  variant?: BadgeVariant;
  /** Size of the badge. Defaults to 'medium'. */
  size?: BadgeSize;
  /**
   * When true, renders a small circular dot indicator instead of text.
   * Requires aria-label when no children are provided.
   */
  dot?: boolean;
  /**
   * Positions the badge as an overlay on an anchor element.
   * When set, the badge is rendered with position: absolute at that corner or edge.
   * The parent element must have position: relative.
   */
  placement?: BadgePlacement;
  /** With `placement`, keeps the whole badge inside, such as on a photo. Defaults to false. */
  isInside?: boolean;
  /** 'soft' is a light fill, 'strong' a dark one that stands out. Defaults to 'soft'. */
  emphasis?: BadgeEmphasis;
  /** The highest number to show. With 99, 120 becomes "99+". */
  max?: number;
  /**
   * What screen readers hear instead of the number, such as "3 unread messages". It should say
   * the whole number, also when `max` cuts it.
   */
  label?: string;
  /**
   * What the badge sits on, with `placement`. On a 'circle', such as an Avatar, a corner badge
   * moves in to touch its edge. Defaults to 'square'.
   */
  anchorShape?: 'square' | 'circle';
  /**
   * Moves a placed badge by this many pixels: [outward sideways, down]. Negative numbers move it
   * the other way. Use it when an icon has empty space around it.
   */
  offset?: [number, number];
  /** Content to display inside the badge. Alternative to children. */
  content?: React.ReactNode;
  /** Label content displayed inside the badge. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Badge
 *
 * An inline label for communicating status, count, or category.
 * Use `dot` for a compact indicator and provide `aria-label` when no
 * visible text is present.
 *
 * @example
 * <Badge variant="success">Active</Badge>
 * <Badge variant="danger" dot aria-label="Error" />
 * <Badge variant="info" size="small">3</Badge>
 */
const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant = 'neutral',
    size = 'medium',
    dot = false,
    placement,
    isInside = false,
    emphasis = 'soft',
    max,
    label,
    anchorShape = 'square',
    offset,
    content,
    children,
    className,
    style,
    ...rest
  },
  ref
) {
  const given = content ?? children;
  const isNumber = typeof given === 'number' || (typeof given === 'string' && /^\d+$/.test(given));
  const resolvedContent = max !== undefined && isNumber && Number(given) > max ? `${max}+` : given;

  const isSingle =
    (typeof resolvedContent === 'number' || typeof resolvedContent === 'string') &&
    String(resolvedContent).length === 1;

  /* The offset is measured by whoever uses the badge, so it can't be in the stylesheet. */
  const rootStyle = offset
    ? ({
        '--superui-badge-offset-x': `${offset[0]}px`,
        '--superui-badge-offset-y': `${offset[1]}px`,
        ...style,
      } as React.CSSProperties)
    : style;

  const classes = [
    'superui-badge',
    'superui-badge--pill',
    emphasis === 'strong' ? 'superui-badge--strong' : 'superui-badge--secondary',
    `superui-badge--${variant}`,
    `superui-badge--${size}`,
    dot && 'superui-badge--dot',
    !dot && isSingle && 'superui-badge--single',
    placement && 'superui-badge--placed',
    placement && `superui-badge--${placement}`,
    placement && isInside && 'superui-badge--inside',
    placement && anchorShape === 'circle' && 'superui-badge--on-circle',
    placement && offset && 'superui-badge--moved',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // When dot=true with no content, aria-label is provided by the caller.
  // A <span> cannot accept aria-label without a role, so we set role="img".
  const hasAriaLabel = Boolean(rest['aria-label']);
  const roleAttr = dot && hasAriaLabel && !resolvedContent ? 'img' : undefined;

  return (
    <span ref={ref} className={classes} role={roleAttr} style={rootStyle} {...rest}>
      {dot && (
        <span className="superui-badge__dot" aria-hidden={resolvedContent ? true : undefined} />
      )}
      {label === undefined ? (
        resolvedContent
      ) : (
        <>
          {resolvedContent != null && <span aria-hidden="true">{resolvedContent}</span>}
          <VisuallyHidden>{label}</VisuallyHidden>
        </>
      )}
    </span>
  );
});

export { Badge };
export default Badge;
