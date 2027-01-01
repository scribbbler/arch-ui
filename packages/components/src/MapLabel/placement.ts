import { CENTER, type MapAnchor, type MapPosition } from '../map-position/mapPosition';

/** Where a label sits, seen from its point. Left is left in every language, as on the map. */
export type MapLabelPlacement =
  | 'top'
  | 'top-left'
  | 'top-right'
  | 'bottom'
  | 'bottom-left'
  | 'bottom-right'
  | 'left'
  | 'right'
  | 'center';

/* Listed in the order to try when the wanted side has no room. */
const ANCHORS: Record<Exclude<MapLabelPlacement, 'center'>, MapAnchor> = {
  top: { x: 0.5, y: 1 },
  bottom: { x: 0.5, y: 0 },
  right: { x: 0, y: 0.5 },
  left: { x: 1, y: 0.5 },
  'top-right': { x: 0, y: 1 },
  'top-left': { x: 1, y: 1 },
  'bottom-right': { x: 0, y: 0 },
  'bottom-left': { x: 1, y: 0 },
};

/**
 * The point of a label that touches the map, as a share of its width and height from its top
 * left corner. Pass it to a map that places the label itself.
 */
export function getMapLabelAnchor(placement: MapLabelPlacement = 'top'): MapAnchor {
  return placement === 'center' ? CENTER : ANCHORS[placement];
}

interface Size {
  width: number;
  height: number;
}

const mirror = (share: number) => 1 - share;

/** Picks a side with room for the whole label. Keeps the wanted one if no side has. */
export function findPlacement(
  wanted: MapLabelPlacement,
  position: MapPosition,
  label: Size,
  map: Size
): MapLabelPlacement {
  if (wanted === 'center' || !map.width || !map.height) return wanted;
  const fits = (placement: MapLabelPlacement) => {
    const anchor = getMapLabelAnchor(placement);
    const left = position.x - anchor.x * label.width;
    const top = position.y - anchor.y * label.height;
    return left >= 0 && top >= 0 && left + label.width <= map.width && top + label.height <= map.height;
  };
  if (fits(wanted)) return wanted;

  /* First the other side of the point, up and down, then left and right, then both. */
  const { x, y } = ANCHORS[wanted];
  const sides = Object.keys(ANCHORS) as (keyof typeof ANCHORS)[];
  const mirrored = [
    [x, mirror(y)],
    [mirror(x), y],
    [mirror(x), mirror(y)],
  ].map(([toX, toY]) => sides.find((side) => ANCHORS[side].x === toX && ANCHORS[side].y === toY));
  return [...mirrored, ...sides].find((side) => side && fits(side)) ?? wanted;
}

/** Moves a free label just enough to stay on the map. */
export function keepOnMap(position: MapPosition, label: Size, map: Size): MapPosition {
  const keep = (at: number, size: number, room: number) =>
    !room || size > room ? at : Math.max(size / 2, Math.min(at, room - size / 2));
  return { x: keep(position.x, label.width, map.width), y: keep(position.y, label.height, map.height) };
}
