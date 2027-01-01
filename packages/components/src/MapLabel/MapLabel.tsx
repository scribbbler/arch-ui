import React, { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { placeOnMap, type MapPosition } from '../map-position/mapPosition';
import { getOwnColorStyle, useOwnColorCheck, type OwnColors } from '../own-colors/ownColors';
import { findPlacement, getMapLabelAnchor, keepOnMap, type MapLabelPlacement } from './placement';
import './MapLabel.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type MapLabelSize = 'small' | 'medium' | 'large';
export type MapLabelSpot = 'circle' | 'square';

export interface MapLabelProps {
  /** The main line, such as "12 min". */
  text: string;
  /** A quieter second line, such as "By the river". */
  detail?: string;
  /** Drawn before the text. Use an icon from @superuikit/icons. */
  icon?: React.ReactNode;
  /** Drawn after the text, such as an icon or a few digits. */
  endEnhancer?: React.ReactNode;
  /** How large the label is. Defaults to 'medium'. */
  size?: MapLabelSize;
  /** Draws a small circle or square on the exact spot. A free label has none. */
  spot?: MapLabelSpot;
  /** Your own background and text color. A chosen label swaps the two. Set both. */
  colors?: OwnColors;
  /** Where the label sits, seen from its point. `center` is free, without a pointer. Defaults to 'top'. */
  placement?: MapLabelPlacement;
  /** The point the label belongs to, in pixels. Leave it out if the map places the label. */
  position?: MapPosition;
  /** Moves the label to another side of its point when it would leave the map. Needs a position. Defaults to true. */
  keepInView?: boolean;
  /** The label people chose. */
  isSelected?: boolean;
  /** Makes the label a button. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Additional CSS class names. */
  className?: string;
}

/* The other sides point with a corner, or not at all. */
const POINTED: MapLabelPlacement[] = ['top', 'bottom', 'left', 'right'];

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * MapLabel
 *
 * One or two lines of text on a map, attached to a point or free. Good for the time of a route,
 * or a few words about a place. It changes sides to stay on the map.
 *
 * @example
 * <MapLabel text="12 min" detail="By the river" position={{ x: 120, y: 80 }} />
 */
const MapLabel = forwardRef<HTMLDivElement, MapLabelProps>(function MapLabel(
  {
    text,
    detail,
    icon,
    endEnhancer,
    size = 'medium',
    spot,
    colors,
    placement = 'top',
    position,
    keepInView = true,
    isSelected = false,
    onClick,
    className,
  },
  ref
) {
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  const checkedRef = useOwnColorCheck('MapLabel', colors, rootRef);

  const [sizes, setSizes] = useState<{ label: DOMSize; map: DOMSize } | null>(null);
  const isFollowing = keepInView && position !== undefined;

  /* The label and the map can both change size, but not when the label only moves. */
  useLayoutEffect(() => {
    const root = rootRef.current;
    const map = root?.offsetParent;
    if (!isFollowing || !root || !map) return undefined;
    const measure = () =>
      setSizes((now) => {
        const next = {
          label: { width: root.offsetWidth, height: root.offsetHeight },
          map: { width: map.clientWidth, height: map.clientHeight },
        };
        return JSON.stringify(now) === JSON.stringify(next) ? now : next;
      });
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(map);
    return () => observer.disconnect();
  }, [isFollowing, text, detail]);

  let side = placement;
  let place = position;
  if (isFollowing && sizes) {
    side = findPlacement(placement, position, sizes.label, sizes.map);
    if (side === 'center') place = keepOnMap(position, sizes.label, sizes.map);
  }

  const hasSpot = spot !== undefined && side !== 'center';
  const placed = placeOnMap(place, getMapLabelAnchor(side));
  const classes = [
    'superui-map-label',
    `superui-map-label--${side}`,
    size !== 'medium' && `superui-map-label--${size}`,
    hasSpot && 'superui-map-label--spotted',
    colors && 'superui-map-label--own-colors',
    isSelected && 'superui-map-label--selected',
    placed.className,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {icon && <span className="superui-map-label__icon" aria-hidden="true">{icon}</span>}
      <span className="superui-map-label__words">
        <span className="superui-map-label__text"><bdi>{text}</bdi></span>
        {detail && (
          <>
            {' '}
            <span className="superui-map-label__detail"><bdi>{detail}</bdi></span>
          </>
        )}
      </span>
      {endEnhancer && <span className="superui-map-label__icon">{endEnhancer}</span>}
      {POINTED.includes(side) && (
        <svg className="superui-map-label__pointer" viewBox="0 0 16 8" aria-hidden="true">
          <path className="superui-map-label__pointer-fill" d="M0.5 -1.5 V-0.5 L8 7 L15.5 -0.5 V-1.5 Z" />
          <path className="superui-map-label__pointer-edge" d="M0 -0.5 H0.5 L8 7 L15.5 -0.5 H16" />
        </svg>
      )}
    </>
  );

  return (
    <div ref={checkedRef} className={classes} style={getOwnColorStyle(colors, placed.style)}>
      {hasSpot && <span className={`superui-map-label__spot superui-map-label__spot--${spot}`} aria-hidden="true" />}
      {onClick ? (
        <button
          type="button"
          className="superui-map-label__bubble superui-map-label__bubble--button"
          aria-pressed={isSelected}
          onClick={onClick}
        >
          {content}
        </button>
      ) : (
        <div className="superui-map-label__bubble">{content}</div>
      )}
    </div>
  );
});

interface DOMSize {
  width: number;
  height: number;
}

export { MapLabel };
export default MapLabel;
