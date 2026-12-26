import React, { useEffect, useRef, useState } from 'react';
import { TrainIcon } from '@superuikit/icons/TrainIcon';
import { MapControls } from '../../../../../packages/components/src/MapControls';
import { MapRoute } from '../../../../../packages/components/src/MapRoute';
import { PlaceMarker } from '../../../../../packages/components/src/PlaceMarker';
import { MAP_HEIGHT, MAP_WIDTH, maps, type Point } from './maps';
import { getStop, type StopId } from './stays';
import './Map.css';

const ZOOMS = [1, 1.5, 2];

export interface VillageMapProps {
  stop: StopId;
  /** Names the map for screen readers. */
  label: string;
  /** The walk to draw, from the platform. */
  walk?: Point[];
  walkLabel?: string;
  /** The point to show in the middle. */
  center: Point;
  /** How close it starts: 0 shows most, 2 is closest. */
  startZoom?: 0 | 1 | 2;
  /** Draws what lies on the map. `place` turns a point into pixels. */
  children: (place: (point: Point) => Point) => React.ReactNode;
}

/** A made-up map of a village, with the station, a walk, and buttons to zoom. */
export function VillageMap({ stop, label, walk, walkLabel, center, startZoom = 0, children }: VillageMapProps) {
  const [zoomStep, setZoomStep] = useState<number>(startZoom);
  const scrollRef = useRef<HTMLDivElement>(null);
  const zoom = ZOOMS[zoomStep];
  const { water, green, streets, rail, houses, station } = maps[stop];
  const place = ({ x, y }: Point) => ({ x: x * zoom, y: y * zoom });

  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    box.scrollLeft = center.x * zoom - box.clientWidth / 2;
    box.scrollTop = center.y * zoom - box.clientHeight / 2;
  }, [center.x, center.y, zoom]);

  return (
    <div className="travel-map">
      <div ref={scrollRef} className="travel-map__scroll" role="region" aria-label={label} tabIndex={0}>
        <div className="travel-map__land">
          <svg
            className="travel-map__drawing"
            width={MAP_WIDTH * zoom}
            height={MAP_HEIGHT * zoom}
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            aria-hidden="true"
          >
            <path className="travel-map__green" d={green} />
            <path className="travel-map__water" d={water} />
            <path className="travel-map__street" d={streets} />
            {houses.map(({ x, y }) => (
              <rect key={`${x} ${y}`} className="travel-map__house" x={x} y={y} width="18" height="16" rx="2" />
            ))}
            <path className="travel-map__rail" d={rail} />
          </svg>
          {walk && <MapRoute points={walk.map(place)} label={walkLabel} />}
          <PlaceMarker name={`${getStop(stop).name} station`} icon={<TrainIcon />} position={place(station)} />
          {children(place)}
        </div>
      </div>
      <MapControls
        corner="top-end"
        onZoomIn={() => setZoomStep(zoomStep + 1)}
        onZoomOut={() => setZoomStep(zoomStep - 1)}
        canZoomIn={zoomStep < ZOOMS.length - 1}
        canZoomOut={zoomStep > 0}
      />
    </div>
  );
}
