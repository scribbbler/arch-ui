import React, { useState } from 'react';
import { BakeryDiningIcon } from '@superuikit/icons/BakeryDiningIcon';
import { SailingIcon } from '@superuikit/icons/SailingIcon';
import { StorefrontIcon } from '@superuikit/icons/StorefrontIcon';
import { Box } from '../../../../../packages/components/src/Box';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Label } from '../../../../../packages/components/src/Label';
import { LocationDot } from '../../../../../packages/components/src/LocationDot';
import { MapMarker } from '../../../../../packages/components/src/MapMarker';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { PlaceMarker } from '../../../../../packages/components/src/PlaceMarker';
import { Stack } from '../../../../../packages/components/src/Stack';
import { walks } from '../travel/maps';
import { VillageMap } from '../travel/VillageMap';
import { places, trip } from './trip';

const icons: Record<string, React.ReactElement> = { bakery: <BakeryDiningIcon />, shop: <StorefrontIcon />, jetty: <SailingIcon /> };

/** The village around the stay. Pressing a place shows what it is. */
export function VillageScreen({ isCheckedIn }: { isCheckedIn: boolean }) {
  const [placeId, setPlaceId] = useState('stay');
  const [stay, ...others] = places;
  const chosen = places.find(({ id }) => id === placeId) ?? stay;
  return (
    <div className="travel-app__fill">
      <VillageMap
        stop={trip.stay.stop}
        label="Map of Quillmere"
        walk={walks[trip.stay.id]}
        walkLabel="Walk from the station to your stay, 12 minutes"
        center={chosen.at}
        startZoom={1}
      >
        {(place) => (
          <>
            {others.map(({ id, name, at }) => (
              <PlaceMarker
                key={id}
                name={name}
                icon={icons[id]}
                position={place(at)}
                isSelected={id === placeId}
                namePlacement="bottom"
                onClick={() => setPlaceId(id)}
              />
            ))}
            <MapMarker hasOutline size="small" label={stay.name} position={place(stay.at)} isSelected={placeId === 'stay'} onClick={() => setPlaceId('stay')} />
            {isCheckedIn && <LocationDot aria-label="You are here" position={place({ x: stay.at.x, y: stay.at.y + 14 })} accuracyRadius={24} />}
          </>
        )}
      </VillageMap>
      <Box position="absolute" bottom="spacing-component-large" start="spacing-component-large" end="spacing-component-large" role="status">
        <Card>
          <CardBody>
            <Stack gap="spacing-component-xsmall">
              <Label size="small" color="color-text-subtle">
                {chosen.kind}
              </Label>
              <Heading level={2} size="xsmall">
                {chosen.name}
              </Heading>
              <Paragraph>{chosen.text}</Paragraph>
              <Paragraph size="small" color="color-text-subtle">
                {chosen.hours}
              </Paragraph>
            </Stack>
          </CardBody>
        </Card>
      </Box>
    </div>
  );
}
