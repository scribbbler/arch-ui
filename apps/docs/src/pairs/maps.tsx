import React from 'react';
import { ParkIcon } from '@superuikit/icons/ParkIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { MapLabel } from '../../../../packages/components/src/MapLabel';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { MapRoute } from '../../../../packages/components/src/MapRoute';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { PlaceMarker } from '../../../../packages/components/src/PlaceMarker';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import type { Pair } from '../components/Pairs';

const THEATER = { x: 236, y: 236 };

/** The way to a theater, and what else is on the map. */
const showTheater = (children: React.ReactNode) =>
  function Theater() {
    return (
      <PictureMap>
        <MapRoute points={[{ x: 40, y: 96 }, { x: 92, y: 96 }, { x: 92, y: 236 }, THEATER]} />
        <MapMarker hasOutline label="Theater" position={THEATER} />
        {children}
      </PictureMap>
    );
  };

const POOLS = [
  ['Lake pool', 80, 130],
  ['City pool', 180, 220],
] as const;
const PARKS = [
  ['Rose park', 66, 110],
  ['Oak park', 100, 116],
  ['Mill park', 164, 200],
  ['Old park', 198, 206],
] as const;

const pools = POOLS.map(([name, x, y]) => <MapMarker key={name} hasOutline label={name} position={{ x, y }} />);
const parks = PARKS.map(([name, x, y]) => (
  <PlaceMarker key={name} name={name} showName={false} icon={<ParkIcon />} position={{ x, y }} />
));

const SHOPS = [
  { name: 'Two Wheels', about: 'Open until 7 PM', x: 70, y: 100 },
  { name: 'Bike Corner', about: 'Open until 6 PM', x: 190, y: 170 },
  { name: 'Fast Lane', about: 'Closed today', x: 90, y: 250 },
];

const shopMap = (
  <PictureMap>
    {SHOPS.map(({ name, x, y }) => (
      <MapMarker key={name} hasOutline label={name} position={{ x, y }} />
    ))}
  </PictureMap>
);

const CAFES = [
  ['4.8', 60, 130],
  ['4.6', 160, 170],
  ['4.5', 220, 110],
  ['4.3', 110, 250],
] as const;

const showDentist = (where: React.ReactNode) => () => (
  <Stack gap="spacing-component-medium">
    <Stack gap="spacing-component-xsmall">
      <Label>Your dentist</Label>
      <Paragraph size="small" color="color-text-subtle">
        Thursday at 11 AM
      </Paragraph>
    </Stack>
    {where}
  </Stack>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: showTheater(
        <>
          <PlaceMarker kind="entrance" name="East door" namePlacement="bottom" position={{ x: 236, y: 262 }} />
          <MapLabel text="6 min" position={{ x: 92, y: 180 }} />
        </>,
      ),
      reason: 'How long it takes, and where to go in. People on their way need no more.',
    },
    dont: {
      show: showTheater(
        <>
          <MapLabel text="Mill Lane 8" position={{ x: 84, y: 96 }} />
          <MapLabel text="320 seats" position={{ x: 180, y: 110 }} />
          <MapLabel text="Open until 11 PM" position={{ x: 110, y: 170 }} />
          <MapLabel text="4.6 stars" position={{ x: 230, y: 176 }} />
          <MapLabel text="6 min" position={{ x: 92, y: 226 }} />
        </>,
      ),
      reason: 'The time is there too, but it gets lost. The rest belongs on the page of the theater.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <PictureMap>
          {parks}
          {pools}
        </PictureMap>
      ),
      reason: 'People look for a pool, so the pools are on top.',
    },
    dont: {
      show: () => (
        <PictureMap>
          {pools}
          {parks}
        </PictureMap>
      ),
      reason: 'The parks cover the names of the pools.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {shopMap}
          <List>
            {SHOPS.map(({ name, about }) => (
              <ListItem key={name}>
                <ListItemLabel description={about}>{name}</ListItemLabel>
              </ListItem>
            ))}
          </List>
        </Stack>
      ),
      reason: 'People can choose from the list alone, also when the map is slow or doesn’t load.',
    },
    dont: {
      show: () => shopMap,
      reason: 'Which one is open? And who can’t see or use the map can’t choose at all.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <PictureMap>
          {CAFES.map(([stars, x, y]) => (
            <MapMarker key={stars} hasOutline label={stars} position={{ x, y }} />
          ))}
          <Box position="absolute" top="spacing-component-medium" start="spacing-component-medium">
            <Button size="small" kind="secondary" hasBackground>
              Search this area
            </Button>
          </Box>
        </PictureMap>
      ),
      reason: 'People move the map to look around. New places come when they press.',
    },
    dont: {
      show: () => (
        <PictureMap>
          <MapLabel text="Searching" placement="center" position={{ x: 145, y: 160 }} />
        </PictureMap>
      ),
      reason: 'Each small move starts a new search, and the places people looked at are gone.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showDentist(
        <Paragraph>
          <Link href="#best-practices">River Walk 9</Link>
        </Paragraph>,
      ),
      reason: 'One press, and it opens in the map that people use already.',
    },
    dont: {
      show: showDentist(
        <PictureMap>
          <MapMarker hasOutline label="Dentist" position={{ x: 140, y: 150 }} />
        </PictureMap>,
      ),
      reason: 'One marker takes half of the page, and nobody can copy the address.',
    },
  },
] satisfies Pair[];
