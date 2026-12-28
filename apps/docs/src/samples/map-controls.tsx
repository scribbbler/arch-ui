/* The live examples on the page of Map controls. */
import React, { useState } from 'react';
import { FullscreenIcon } from '@superuikit/icons/FullscreenIcon';
import { PedalBikeIcon } from '@superuikit/icons/PedalBikeIcon';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { LocationDot } from '../../../../packages/components/src/LocationDot';
import { MapControls, type MapLocateStatus } from '../../../../packages/components/src/MapControls';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';

const YOU = { x: 92, y: 96 };

const RACKS = [
  { name: 'Bike racks at the station', x: 150, y: 96 },
  { name: 'Bike racks at the library', x: 92, y: 200 },
];

export interface ZoomingMapProps {
  /** What the browser says when people ask where they are. */
  answer?: MapLocateStatus;
  hasBikeRacks?: boolean;
}

/** A map that zooms, and finds people after a moment. */
export function ZoomingMap({ answer = 'found', hasBikeRacks = false }: ZoomingMapProps): React.ReactElement {
  const [zoom, setZoom] = useState(1);
  const [status, setStatus] = useState<MapLocateStatus>('ready');
  const findMe = () => {
    setStatus('busy');
    setTimeout(() => setStatus(answer), 800);
  };
  return (
    <PictureMap zoom={zoom}>
      {hasBikeRacks &&
        RACKS.map(({ name, x, y }) => (
          <MapMarker
            key={name}
            hasOutline
            icon={<PedalBikeIcon />}
            aria-label={name}
            position={{ x: x * zoom, y: y * zoom }}
          />
        ))}
      {status === 'found' && <LocationDot position={{ x: YOU.x * zoom, y: YOU.y * zoom }} />}
      <MapControls
        corner="bottom-end"
        onZoomIn={() => setZoom(zoom + 0.5)}
        onZoomOut={() => setZoom(zoom - 0.5)}
        canZoomIn={zoom < 2}
        canZoomOut={zoom > 1}
        onLocate={findMe}
        locateStatus={status}
      />
    </PictureMap>
  );
}

/** One more button below the others. */
export function OwnButton(): React.ReactElement {
  const [zoom, setZoom] = useState(2);
  return (
    <PictureMap zoom={zoom}>
      <MapControls
        corner="bottom-end"
        onZoomIn={() => setZoom(zoom + 0.5)}
        onZoomOut={() => setZoom(zoom - 0.5)}
        canZoomIn={zoom < 2}
        canZoomOut={zoom > 1}
      >
        <Button kind="tertiary" shape="square" aria-label="Show the whole town" onClick={() => setZoom(1)}>
          <FullscreenIcon />
        </Button>
      </MapControls>
    </PictureMap>
  );
}

/** People find a place near them, or type an address. */
export function BikeRacks(): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      <FormControl>
        <FormLabel>Where are you?</FormLabel>
        <Input placeholder="Street or place" />
      </FormControl>
      <ZoomingMap hasBikeRacks />
    </Stack>
  );
}
