import React from 'react';
import { Skeleton } from '../Skeleton';
import './IllustrationSlot.css';

/* The place for a badge: a small flat picture that belongs to a message, a card or a dialog.
   The library has the place only. Apps bring the drawing, as an SVG or an image. */

export type IllustrationSlotSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';

/** Pictures are decorative, because the words beside them say the same. One with a name of its own is not. */
const hasName = (node: React.ReactNode) =>
  React.isValidElement<Record<string, unknown>>(node) &&
  ['alt', 'aria-label', 'aria-labelledby'].some((name) => Boolean(node.props[name]));

export interface IllustrationSlotProps {
  children?: React.ReactNode;
  size: IllustrationSlotSize;
  /** Draws an edge in the color of the text around the shape. For a strong background. */
  hasEdge?: boolean;
  /** A shape of the same size in its place. */
  isLoading?: boolean;
  className?: string;
}

export function IllustrationSlot({ children, size, hasEdge, isLoading, className }: IllustrationSlotProps) {
  const classes = [
    'superui-illustration-slot',
    `superui-illustration-slot--${size}`,
    hasEdge && 'superui-illustration-slot--edge',
    className,
  ].filter(Boolean).join(' ');
  return (
    <span className={classes} aria-hidden={isLoading || !hasName(children) || undefined}>
      {isLoading ? <Skeleton variant="rectangular" fillSpace className="superui-illustration-slot__shape" /> : children}
    </span>
  );
}
