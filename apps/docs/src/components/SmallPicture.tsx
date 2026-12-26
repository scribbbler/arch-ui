import React from 'react';
import './SmallPicture.css';

/* React 18 only knows `inert` as text. */
const LOCKED = { inert: '' } as Record<string, string>;

/**
 * Draws real components as a small picture. Nobody can get into it: not with a mouse, not with
 * Tab, not with a screen reader.
 */
export default function SmallPicture({
  isWide = false,
  isFull = false,
  children,
}: {
  /** Draws it smaller, for things that need more room. */
  isWide?: boolean;
  /** Fills the picture from edge to edge, for bars and panels. */
  isFull?: boolean;
  children: React.ReactNode;
}): React.ReactElement {
  const classes = ['docs-picture', isWide && 'docs-picture--wide', isFull && 'docs-picture--full'];
  return (
    <div className={classes.filter(Boolean).join(' ')} aria-hidden="true" {...LOCKED}>
      <div className="docs-picture__stage">{children}</div>
    </div>
  );
}
