import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import {
  CENTER,
  joinWords,
  placeOnMap,
  type MapAnchor,
  type MapPosition,
  type MapTextPlacement,
} from '../map-position/mapPosition';
import { MapText } from '../map-position/MapText';
import { useMapDrag } from '../map-position/useMapDrag';
import { getOwnColorStyle, useOwnColorCheck, type OwnColors } from '../own-colors/ownColors';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type MapMarkerLabels } from './MapMarker.labels';
import './MapMarker.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type MapMarkerSize = 'xxsmall' | 'xsmall' | 'small' | 'medium' | 'large';
export type MapMarkerShape = 'circle' | 'square';
export type MapMarkerVariant = 'default' | 'active' | 'muted';
export type MapMarkerStem = 'pointer' | 'short' | 'medium' | 'long' | 'none';

export interface MapMarkerProps {
  /** Text label displayed on or near the marker. */
  label?: string;
  /**
   * Controls the marker size. Defaults to 'medium'. 'xsmall' and 'xxsmall' are plain dots for a crowded map:
   * they lie on the spot itself, and the label, icon and badge only name them.
   */
  size?: MapMarkerSize;
  /** The shape of a dot, so two kinds of places differ by more than color. Defaults to 'circle'. */
  shape?: MapMarkerShape;
  /** Visual variant of the marker. Defaults to 'default'. */
  variant?: MapMarkerVariant;
  /** Additional CSS class names. */
  className?: string;

  /** Drawn in the marker, before the label. Use an icon from @superuikit/icons. */
  icon?: React.ReactNode;
  /** Drawn in the marker, after the label, such as an icon or a few digits. Screen readers don't say it. */
  endEnhancer?: React.ReactNode;
  /** Your own background and text color. An outline takes the text color. Set both. */
  colors?: OwnColors;
  /** What joins the marker to the map. Defaults to 'pointer'. */
  stem?: MapMarkerStem;
  /** Text beside the marker, such as the name of a place. */
  caption?: string;
  /** Where the caption goes. Defaults to 'bottom'. */
  captionPlacement?: MapTextPlacement;
  /** A number or short word on the corner. */
  badge?: string | number;
  /** What the badge means, such as "3 places left". Screen readers say it instead of the badge. */
  badgeLabel?: string;
  /** The marker people chose. It grows and gets a double edge. */
  isSelected?: boolean;
  /** Draws an edge in the opposite color, so the marker shows on light and dark maps. */
  hasOutline?: boolean;
  /** Replaces the accessible name, which is made from the label, caption and badge. */
  'aria-label'?: string;

  /** Where the marker touches the map, in pixels. Leave it out if the map places the marker. */
  position?: MapPosition;
  /** Where the marker starts, when it keeps its own position. */
  defaultPosition?: MapPosition;
  /** Lets people move the marker with a pointer or the arrow keys. Needs a position. */
  isDraggable?: boolean;
  /** Shows the marker lifted. Set it when the map itself does the dragging. */
  isDragging?: boolean;
  /** Called while the marker moves. */
  onPositionChange?: (position: MapPosition) => void;
  /** Called when the marker has stopped, which is the time to save. */
  onMoveEnd?: (position: MapPosition) => void;
  /** Where the marker is, in words, such as an address. Screen readers say each change. */
  positionText?: string;

  /** Makes the marker a button. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Override default labels for internationalisation. */
  labels?: Partial<MapMarkerLabels>;
}

/** Too small to hold anything. */
const isDotSize = (size?: MapMarkerSize) => size === 'xsmall' || size === 'xxsmall';

/* ─── Anchor ─────────────────────────────────────────────────────────────────── */

/**
 * The point where a marker touches the map, as a share of its width and height from its top
 * left corner. Pass it to a map that places the marker itself.
 *
 * @example
 * const { x, y } = getMapMarkerAnchor(); // 0.5 and 1: the middle of the bottom edge
 */
export function getMapMarkerAnchor({ stem = 'pointer', size }: Pick<MapMarkerProps, 'stem' | 'size'> = {}): MapAnchor {
  return stem === 'none' || isDotSize(size) ? CENTER : { x: 0.5, y: 1 };
}

/* ─── Drawing ────────────────────────────────────────────────────────────────── */

/* Two units wide and one high, with the tip at the bottom. Both rise behind the head, so no gap
   shows between them. Under a circle, or a head with hardly a flat side, the sides are steeper, to
   run into its curve. */
const TAIL = 'M0 -0.25 V0 L1 1 L2 0 V-0.25 Z';
const TAIL_UNDER_CURVE = 'M-0.25 -0.75 L1 1 L2.25 -0.75 Z';

function Stem({ stem, isCurved, className }: { stem: MapMarkerStem; isCurved: boolean; className: string }) {
  if (stem === 'none') return null;
  if (stem !== 'pointer') {
    return <span className={`${className} superui-map-marker__needle superui-map-marker__needle--${stem}`} aria-hidden="true" />;
  }
  const d = isCurved ? TAIL_UNDER_CURVE : TAIL;
  return (
    <svg className={`${className} superui-map-marker__tail`} viewBox="0 0 2 1" aria-hidden="true">
      <path className="superui-map-marker__tail-fill" d={d} />
      <path className="superui-map-marker__tail-layer" d={d} />
    </svg>
  );
}

/** The whole shape again, a little larger. It lies behind the marker, so only its rim shows. */
function Edge({ kind, ...stem }: { kind: 'inner' | 'outer'; stem: MapMarkerStem; isCurved: boolean }) {
  return (
    <span className={`superui-map-marker__edge superui-map-marker__edge--${kind}`} aria-hidden="true">
      <span className="superui-map-marker__edge-head" />
      <Stem {...stem} className="superui-map-marker__edge-stem" />
    </span>
  );
}

/* ─── MapMarker ──────────────────────────────────────────────────────────────── */

/**
 * MapMarker
 *
 * A map pin/marker component for location indicators.
 *
 * @example
 * <MapMarker label="HQ" size="large" variant="active" />
 *
 * @example
 * <MapMarker label="Branch" variant="muted" />
 *
 * @example
 * <MapMarker hasOutline label="Mill Street" position={{ x: 120, y: 80 }} onClick={open} />
 */
const MapMarker = forwardRef<HTMLDivElement, MapMarkerProps>(function MapMarker(
  {
    label,
    size = 'medium',
    variant = 'default',
    className,
    icon,
    shape = 'circle',
    endEnhancer,
    colors,
    stem: wantedStem = 'pointer',
    caption,
    captionPlacement = 'bottom',
    badge,
    badgeLabel,
    isSelected = false,
    hasOutline = false,
    'aria-label': ariaLabel,
    position: positionProp,
    defaultPosition,
    isDraggable = false,
    isDragging = false,
    onPositionChange,
    onMoveEnd,
    positionText,
    onClick,
    labels: labelsProp,
  },
  ref
) {
  const labels = useWords('mapMarker', DEFAULT_LABELS, labelsProp);
  const hintId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const checkedRef = useOwnColorCheck('MapMarker', colors, rootRef);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  const [ownPosition, setOwnPosition] = useState(defaultPosition);
  const position = positionProp ?? ownPosition;
  const canMove = isDraggable && position !== undefined;
  const isMoving = useMapDrag({
    rootRef,
    buttonRef,
    position,
    isEnabled: canMove,
    onMove: (to) => {
      if (!positionProp) setOwnPosition(to);
      onPositionChange?.(to);
    },
    onMoveEnd: (to) => onMoveEnd?.(to),
  });

  const isDot = isDotSize(size);
  const stem = isDot ? 'none' : wantedStem;
  const isCircle = Boolean(icon) && !label && !endEnhancer;
  const isCurved = isCircle || (!icon && !endEnhancer && (label ?? '').length < 2);
  const isButton = Boolean(onClick) || canMove;
  const isLifted = isDragging || isMoving;
  const placed = placeOnMap(position, getMapMarkerAnchor({ stem, size }));
  const name = ariaLabel || joinWords([label, caption, badgeLabel ?? badge]) || labels.marker;

  const classes = [
    'superui-map-marker',
    `superui-map-marker--${size}`,
    `superui-map-marker--${variant}`,
    isDot && `superui-map-marker--dot superui-map-marker--${shape}`,
    isCircle && !isDot && 'superui-map-marker--icon-only',
    colors && 'superui-map-marker--own-colors',
    badge !== undefined && !isDot && 'superui-map-marker--badged',
    hasOutline && 'superui-map-marker--outlined',
    isSelected && 'superui-map-marker--selected',
    isLifted && 'superui-map-marker--lifted',
    canMove && 'superui-map-marker--draggable',
    placed.className,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const pin = (
    <>
      {isLifted && <span className="superui-map-marker__drag-shadow" aria-hidden="true" />}
      <span className="superui-map-marker__body">
        {isSelected && <Edge kind="outer" stem={stem} isCurved={isCurved} />}
        <Edge kind="inner" stem={stem} isCurved={isCurved} />
        <Stem stem={stem} isCurved={isCurved} className="superui-map-marker__stem" />
        <span className="superui-map-marker__head superui-map-marker__head--rounded">
          {icon && !isDot && <span className="superui-map-marker__icon" aria-hidden="true">{icon}</span>}
          {label && !isDot && <span className="superui-map-marker__label">{label}</span>}
          {endEnhancer && !isDot && <span className="superui-map-marker__icon" aria-hidden="true">{endEnhancer}</span>}
        </span>
        {badge !== undefined && !isDot && <span className="superui-map-marker__badge"><bdi>{badge}</bdi></span>}
      </span>
      {caption && <MapText placement={captionPlacement}>{caption}</MapText>}
    </>
  );

  return (
    <div
      ref={checkedRef}
      className={classes}
      style={getOwnColorStyle(colors, placed.style)}
      {...(!isButton && { role: 'img', 'aria-label': name })}
    >
      {isButton ? (
        <button
          ref={buttonRef}
          type="button"
          className="superui-map-marker__pin superui-map-marker__pin--button"
          aria-label={name}
          aria-pressed={onClick ? isSelected : undefined}
          aria-describedby={canMove ? hintId : undefined}
          onClick={onClick}
        >
          {pin}
        </button>
      ) : (
        <div className="superui-map-marker__pin">{pin}</div>
      )}
      {canMove && (
        <>
          <span id={hintId}>
            <VisuallyHidden>{labels.move}</VisuallyHidden>
          </span>
          <span role="status">
            <VisuallyHidden>{positionText}</VisuallyHidden>
          </span>
        </>
      )}
    </div>
  );
});

export { MapMarker };
export default MapMarker;
export type { MapMarkerLabels } from './MapMarker.labels';
export { DEFAULT_LABELS as DEFAULT_MAP_MARKER_LABELS } from './MapMarker.labels';
