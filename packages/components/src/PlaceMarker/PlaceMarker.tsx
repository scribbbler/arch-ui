import React, { forwardRef } from 'react';
import { DoorOpenIcon } from '@superuikit/icons/DoorOpenIcon';
import { LocationOnIcon } from '@superuikit/icons/LocationOnIcon';
import { CENTER, placeOnMap, type MapPosition, type MapTextPlacement } from '../map-position/mapPosition';
import { MapText } from '../map-position/MapText';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type PlaceMarkerLabels } from './PlaceMarker.labels';
import './PlaceMarker.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type PlaceMarkerKind = 'place' | 'entrance';
export type PlaceMarkerSize = 'small' | 'medium' | 'large';

export interface PlaceMarkerProps {
  /** What is there, such as "Flower shop" or "North door". */
  name: string;
  /** A place is round. An entrance is square and has a door. Defaults to 'place'. */
  kind?: PlaceMarkerKind;
  /** Replaces the icon. Use one from @superuikit/icons. */
  icon?: React.ReactNode;
  /** `small` is a dot without an icon, for a map that shows a large area. Defaults to 'medium'. */
  size?: PlaceMarkerSize;
  /** Shows the name beside the marker. Screen readers always say it. Defaults to true. */
  showName?: boolean;
  /** Where the name goes. Defaults to 'end'. */
  namePlacement?: MapTextPlacement;
  /** The marker people chose. */
  isSelected?: boolean;
  /** Where the middle of the marker goes, in pixels. Leave it out if the map places the marker. */
  position?: MapPosition;
  /** Makes the marker a button. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Override default labels for internationalisation. */
  labels?: Partial<PlaceMarkerLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PlaceMarker
 *
 * A quiet marker for what is around: shops, stops, and the doors people can use. Its middle
 * touches the map. For the few places that matter most, use MapMarker.
 *
 * @example
 * <PlaceMarker name="Flower shop" icon={<StorefrontIcon />} position={{ x: 120, y: 80 }} />
 * <PlaceMarker kind="entrance" name="North door" />
 */
const PlaceMarker = forwardRef<HTMLDivElement, PlaceMarkerProps>(function PlaceMarker(
  {
    name,
    kind = 'place',
    icon,
    size = 'medium',
    showName = true,
    namePlacement = 'end',
    isSelected = false,
    position,
    onClick,
    labels: labelsProp,
    className,
  },
  ref
) {
  const labels = useWords('placeMarker', DEFAULT_LABELS, labelsProp);
  const accessibleName = kind === 'entrance' ? labels.entrance(name) : name;
  const placed = placeOnMap(position, CENTER);

  const classes = [
    'superui-place-marker',
    `superui-place-marker--${kind}`,
    `superui-place-marker--${size}`,
    isSelected && 'superui-place-marker--selected',
    placed.className,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span className="superui-place-marker__shape" aria-hidden="true">
        {size !== 'small' && (icon ?? (kind === 'entrance' ? <DoorOpenIcon /> : <LocationOnIcon />))}
      </span>
      {showName && <MapText placement={namePlacement}>{name}</MapText>}
    </>
  );

  return (
    <div
      ref={ref}
      className={classes}
      style={placed.style}
      {...(!onClick && { role: 'img', 'aria-label': accessibleName })}
    >
      {onClick ? (
        <button
          type="button"
          className="superui-place-marker__mark superui-place-marker__mark--button"
          aria-label={accessibleName}
          aria-pressed={isSelected}
          onClick={onClick}
        >
          {content}
        </button>
      ) : (
        <div className="superui-place-marker__mark">{content}</div>
      )}
    </div>
  );
});

export { PlaceMarker };
export default PlaceMarker;
export type { PlaceMarkerLabels } from './PlaceMarker.labels';
export { DEFAULT_LABELS as DEFAULT_PLACE_MARKER_LABELS } from './PlaceMarker.labels';
