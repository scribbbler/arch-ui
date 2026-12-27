import React, { forwardRef } from 'react';
import { CENTER, joinWords, placeOnMap, type MapPosition } from '../map-position/mapPosition';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type LocationDotLabels } from './LocationDot.labels';
import './LocationDot.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type LocationDotKind = 'dot' | 'arrow';
export type LocationDotSize = 'small' | 'medium' | 'large';

export interface LocationDotProps {
  /** Where someone is, in pixels. Leave it out if the map places the dot. */
  position?: MapPosition;
  /** `arrow` is for finding the way, when the direction matters most. Defaults to 'dot'. */
  kind?: LocationDotKind;
  /** How large the drawing is. Defaults to 'medium'. */
  size?: LocationDotSize;
  /** Which way someone faces, in degrees clockwise from the top of the map. */
  heading?: number;
  /** How far off the place can be, in pixels. Draws a circle. */
  accuracyRadius?: number;
  /** There is no signal, so this is the last known place. */
  isLost?: boolean;
  /** Override default labels for internationalisation. */
  labels?: Partial<LocationDotLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* Drawn around the middle of a 48 by 48 box. The nose touches the circle, so they look like one drop. */
const NOSE = 'M24 8.5 L30.8 19.7 L17.2 19.7 Z';
const ARROW = 'M24 8 L36 37 L24 31 L12 37 Z';

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * LocationDot
 *
 * Shows where someone is on a map, how sure that is, and which way they face.
 *
 * @example
 * <LocationDot position={{ x: 120, y: 80 }} accuracyRadius={40} heading={90} />
 */
const LocationDot = forwardRef<HTMLDivElement, LocationDotProps>(function LocationDot(
  { position, kind = 'dot', size = 'medium', heading, accuracyRadius = 0, isLost = false, labels: labelsProp, className },
  ref
) {
  const labels = useWords('locationDot', DEFAULT_LABELS, labelsProp);
  const hasCircle = accuracyRadius > 0 && !isLost;
  /* Without a signal the direction is old too. */
  const degrees = heading === undefined || isLost ? undefined : ((heading % 360) + 360) % 360;

  let place = labels.here;
  if (isLost) place = labels.lost;
  else if (hasCircle) place = labels.near;

  const placed = placeOnMap(position, CENTER);
  const style = {
    ...placed.style,
    '--superui-location-heading': `${degrees ?? 0}deg`,
    ...(hasCircle && { '--superui-location-accuracy': `${accuracyRadius}px` }),
  } as React.CSSProperties;

  return (
    <div
      ref={ref}
      className={['superui-location-dot', size !== 'medium' && `superui-location-dot--${size}`, isLost && 'superui-location-dot--lost', placed.className, className]
        .filter(Boolean)
        .join(' ')}
      style={style}
      role="img"
      aria-label={joinWords([place, degrees === undefined ? undefined : labels.facing(degrees)])}
    >
      {hasCircle && <span className="superui-location-dot__accuracy" />}
      <svg className="superui-location-dot__drawing" viewBox="0 0 48 48" aria-hidden="true">
        {/* All edges first, so none of them runs through the shape. */}
        {['edge', 'fill'].map((part) => (
          <g key={part} className={`superui-location-dot__${part}`}>
            {kind === 'arrow' && <path className="superui-location-dot__turning" d={ARROW} />}
            {kind === 'dot' && degrees !== undefined && <path className="superui-location-dot__turning" d={NOSE} />}
            {kind === 'dot' && <circle cx="24" cy="24" r="8" />}
          </g>
        ))}
      </svg>
    </div>
  );
});

export { LocationDot };
export default LocationDot;
export type { LocationDotLabels } from './LocationDot.labels';
export { DEFAULT_LABELS as DEFAULT_LOCATION_DOT_LABELS } from './LocationDot.labels';
