import type React from 'react';
import './map-position.css';

/* Shared by the parts that go on a map. See decisions/0027-place-map-parts-by-pixel-over-any-map.md. */

/** A place on the map, in pixels from the top left corner of the box that holds the parts. */
export interface MapPosition {
  x: number;
  y: number;
}

/**
 * The point of an element that touches the map, as a share of its width and height, counted
 * from its top left corner. `{ x: 0.5, y: 1 }` is the middle of the bottom edge.
 */
export interface MapAnchor {
  x: number;
  y: number;
}

export const CENTER: MapAnchor = { x: 0.5, y: 0.5 };

/** Puts the anchor of an element on a place. Gives nothing without a place, so the map can put it. */
export function placeOnMap(
  position: MapPosition | undefined,
  anchor: MapAnchor
): { className?: string; style?: React.CSSProperties } {
  if (!position) return {};
  return {
    className: 'superui-map-placed',
    style: {
      '--superui-map-x': `${position.x}px`,
      '--superui-map-y': `${position.y}px`,
      '--superui-map-anchor-x': `${anchor.x * 100}%`,
      '--superui-map-anchor-y': `${anchor.y * 100}%`,
    } as React.CSSProperties,
  };
}

/** Where the name of a marker goes. `start` and `end` follow the reading direction. */
export type MapTextPlacement = 'top' | 'bottom' | 'start' | 'end';

export const joinWords = (words: (string | number | undefined)[]) =>
  words.filter((word) => word !== undefined && word !== '').join(', ');
