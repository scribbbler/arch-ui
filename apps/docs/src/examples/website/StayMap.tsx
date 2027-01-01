import React, { useState } from 'react';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Button } from '../../../../../packages/components/src/Button';
import { ButtonGroup } from '../../../../../packages/components/src/ButtonGroup';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { MapMarker } from '../../../../../packages/components/src/MapMarker';
import { Stack } from '../../../../../packages/components/src/Stack';
import { formatPrice } from '../travel/format';
import { getDoor, walks } from '../travel/maps';
import { type Stay, stops } from '../travel/stays';
import { VillageMap } from '../travel/VillageMap';
import { StayCard } from './StayCard';

export interface StayMapProps {
  found: Stay[];
  saved: string[];
  onSave: (id: string) => void;
}

/** The same stays on a map, one stop at a time. The chosen one shows its walk and its card. */
export function StayMap({ found, saved, onSave }: StayMapProps) {
  const open = stops.filter(({ id }) => found.some(({ stop }) => stop === id));
  const [stopId, setStopId] = useState(open[0].id);
  const [stayId, setStayId] = useState('');
  const stop = open.find(({ id }) => id === stopId) ?? open[0];
  const here = found.filter((stay) => stay.stop === stop.id);
  const chosen = here.find(({ id }) => id === stayId) ?? here[0];

  return (
    <Stack gap="spacing-component-large">
      {open.length > 1 && (
        <ButtonGroup aria-label="Stop" size="small" overflow="scroll" selected={open.indexOf(stop)} onChange={(_, index) => setStopId(open[index].id)}>
          {open.map(({ id, name }) => (
            <Button key={id}>{name}</Button>
          ))}
        </ButtonGroup>
      )}
      <Grid columns={{ base: 1, small: 3 }} gap="spacing-component-large" align="start">
        <GridItem span={{ base: 1, small: 2 }}>
          <AspectRatioBox aspectRatio={4 / 3}>
            <VillageMap
              key={stop.id}
              stop={stop.id}
              label={`Map of ${stop.name}`}
              walk={walks[chosen.id]}
              walkLabel={`Walk to ${chosen.name}, ${chosen.walk} minutes`}
              center={getDoor(chosen.id)}
            >
              {(place) =>
                here.map((stay) => (
                  <MapMarker
                    key={stay.id}
                    hasOutline
                    label={formatPrice(stay.price)}
                    aria-label={`${stay.name}, ${formatPrice(stay.price)} a night`}
                    position={place(getDoor(stay.id))}
                    isSelected={stay === chosen}
                    onClick={() => setStayId(stay.id)}
                  />
                ))
              }
            </VillageMap>
          </AspectRatioBox>
        </GridItem>
        <StayCard stay={chosen} isSaved={saved.includes(chosen.id)} onSave={onSave} level={2} />
      </Grid>
    </Stack>
  );
}
