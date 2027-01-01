/* The live example on the page of Maps. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { List, ListItem } from '../../../../packages/components/src/List';
import { MapControls } from '../../../../packages/components/src/MapControls';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { PlaceMarker } from '../../../../packages/components/src/PlaceMarker';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';

const PLACES = [
  { name: 'Library', address: 'Park Street 4', x: 130, y: 110 },
  { name: 'Post office', address: 'Mill Lane 12', x: 230, y: 176 },
  { name: 'Bakery', address: 'Bridge Road 1', x: 60, y: 250 },
];

/** The one on top: the same places on a map and in a list. People can choose in both. */
export function MapWithList(): React.ReactElement {
  const [chosen, setChosen] = useState('Library');
  const [zoom, setZoom] = useState(1);
  return (
    <Stack gap="spacing-component-large">
      <PictureMap zoom={zoom}>
        <PlaceMarker kind="entrance" name="North door" position={{ x: 190 * zoom, y: 40 * zoom }} />
        {PLACES.map(({ name, x, y }) => (
          <MapMarker
            key={name}
            hasOutline
            label={name}
            position={{ x: x * zoom, y: y * zoom }}
            isSelected={chosen === name}
            onClick={() => setChosen(name)}
          />
        ))}
        <MapControls
          corner="bottom-end"
          onZoomIn={() => setZoom(1.5)}
          onZoomOut={() => setZoom(1)}
          canZoomIn={zoom === 1}
          canZoomOut={zoom > 1}
        />
      </PictureMap>
      <List>
        {PLACES.map(({ name, address }) => (
          <ListItem
            key={name}
            endEnhancer={
              <Button
                kind="secondary"
                size="small"
                isSelected={chosen === name}
                aria-label={`Show ${name}`}
                onClick={() => setChosen(name)}
              >
                Show
              </Button>
            }
          >
            {name}, {address}
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}
