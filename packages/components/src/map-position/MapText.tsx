import type { MapTextPlacement } from './mapPosition';

/** A name beside a marker, on a small plate. Not part of the public API. */
export function MapText({ placement, children }: { placement: MapTextPlacement; children: string }) {
  return (
    <span className={`superui-map-text superui-map-text--${placement}`}>
      <bdi className="superui-map-text__plate">{children}</bdi>
    </span>
  );
}
