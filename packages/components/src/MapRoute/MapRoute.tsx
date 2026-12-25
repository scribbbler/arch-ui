import React, { forwardRef } from 'react';
import type { MapPosition } from '../map-position/mapPosition';
import './MapRoute.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type MapRouteVariant = 'chosen' | 'other' | 'done';

export interface MapRouteProps {
  /** The line, in pixels from the top left corner of the box that holds the parts. */
  points: MapPosition[];
  /** `chosen` stands out, `other` is a choice people didn't make, and `done` is behind them. Defaults to 'chosen'. */
  variant?: MapRouteVariant;
  /** What the line shows, such as "Walk by the river, 12 minutes". Without it, screen readers skip the line. */
  label?: string;
  /** Lets people choose the line with a pointer. Always offer the same with a MapLabel or a list. */
  onClick?: React.MouseEventHandler<SVGPathElement>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── A point on the line ────────────────────────────────────────────────────── */

/**
 * Finds a point along a line, such as the place for a label. `share` goes from 0, the start, to
 * 1, the end.
 *
 * @example
 * <MapLabel text="12 min" position={getMapRoutePoint(points, 0.5)} />
 */
export function getMapRoutePoint(points: MapPosition[], share = 0.5): MapPosition | undefined {
  const parts = points.slice(1).map((to, i) => {
    const from = points[i];
    return { from, to, length: Math.hypot(to.x - from.x, to.y - from.y) };
  });
  const total = parts.reduce((sum, { length }) => sum + length, 0);
  let left = Math.max(0, Math.min(share, 1)) * total;
  for (const { from, to, length } of parts) {
    if (length > 0 && left <= length) {
      const part = left / length;
      return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
    }
    left -= length;
  }
  return points[points.length - 1];
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * MapRoute
 *
 * A line on a map: the way people chose, another way, or the part that is done. It fills the box
 * that holds the parts, so draw it first and markers after it.
 *
 * @example
 * <MapRoute points={[{ x: 20, y: 20 }, { x: 80, y: 60 }]} label="Walk by the river, 12 minutes" />
 */
const MapRoute = forwardRef<SVGSVGElement, MapRouteProps>(function MapRoute(
  { points, variant = 'chosen', label, onClick, className },
  ref
) {
  const line = points.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');

  return (
    <svg
      ref={ref}
      className={['superui-map-route', `superui-map-route--${variant}`, className].filter(Boolean).join(' ')}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <path className="superui-map-route__casing" d={line} />
      <path className="superui-map-route__line" d={line} />
      {onClick && <path className="superui-map-route__target" d={line} onClick={onClick} />}
    </svg>
  );
});

export { MapRoute };
export default MapRoute;
