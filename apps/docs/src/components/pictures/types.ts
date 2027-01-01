import type { ReactElement } from 'react';

export interface Picture {
  show: () => ReactElement;
  /** Draws it smaller, for things that need more room. */
  isWide?: boolean;
  /** Fills the picture from edge to edge, for bars and panels. */
  isFull?: boolean;
}

/** By the name of the page, such as `date-picker`. */
export type Pictures = Record<string, Picture>;

/** The pictures can't be used, so nothing happens. */
export const nothing = () => undefined;
