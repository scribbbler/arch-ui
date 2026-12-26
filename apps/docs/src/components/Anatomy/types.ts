import type { ReactElement } from 'react';

export type Side = 'top' | 'bottom' | 'start' | 'end';
export type Need = 'required' | 'optional' | 'recommended';

/** One part of a component, and where its name goes. */
export interface AnatomyPart {
  /** The same part has the same name on every page, such as "Label" or "Leading icon". */
  name: string;
  need: Need;
  /** What it is for, in one short sentence. */
  use: string;
  /** A selector for the part in the drawn component. The first match counts. */
  find: string;
  /** The side of the component that the name goes on. */
  side: Side;
  /** The side for its number on a narrow screen, when the component puts it somewhere else there. */
  narrowSide?: Side;
  /** Several elements are one part, so the outline goes around all of them. */
  isEvery?: boolean;
  /** Draws a bracket along the side instead of an outline. For a part that holds other parts. */
  isGroup?: boolean;
  /**
   * The part touches the next one, like two buttons in one set. An outline of its own would make
   * them look apart, so only the line points into it.
   */
  isJoined?: boolean;
}

export interface AnatomyDrawing {
  /** What sets this one apart, when there is more than one, such as "Icon only". */
  caption?: string;
  /** The component. Nobody can use it here, so nothing happens. It gets the address of a photo. */
  show: (picture: string) => ReactElement;
  /**
   * A panel opens on top of the whole page, so `show` can't be the real one. It has the same
   * elements and classes, and a test looks for every part in the real one, which goes here.
   */
  real?: () => ReactElement;
  /** How much room the component gets. Without it, it is as wide as it wants to be. */
  width?: 'xsmall' | 'small' | 'medium' | 'large' | 'full';
  /** How much larger it is drawn, so small parts can be told apart. */
  scale?: 'medium' | 'large';
  parts: AnatomyPart[];
}

/** The drawings of one page. The first ones name every part the page has. */
export type AnatomyData = AnatomyDrawing[];

/** The components in a drawing can't be used, so nothing happens. */
export const nothing = () => undefined;
