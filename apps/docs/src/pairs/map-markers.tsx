import React from 'react';
import { FlagIcon } from '@superuikit/icons/FlagIcon';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { LocalFireDepartmentIcon } from '@superuikit/icons/LocalFireDepartmentIcon';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { PlaceMarker } from '../../../../packages/components/src/PlaceMarker';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import type { Pair, PairGroups } from '../components/Pairs';

/** From the best to the least, with the pixels from the left and the top. */
const CAFES = [
  ['4.9', 60, 76],
  ['4.8', 190, 150],
  ['4.6', 96, 210],
  ['4.5', 84, 98],
  ['4.4', 116, 132],
  ['4.3', 150, 110],
  ['4.2', 206, 92],
  ['4.1', 214, 186],
  ['4.0', 160, 188],
  ['3.9', 130, 236],
  ['3.8', 62, 178],
  ['3.7', 190, 236],
] as const;

const showCafes = (inFull: number) =>
  function Cafes() {
    return (
      <PictureMap>
        {CAFES.map(([label, x, y], index) => (
          <MapMarker
            key={label}
            hasOutline
            size={index < inFull ? 'medium' : 'xsmall'}
            {...(index < inFull ? { label } : { 'aria-label': `Café, ${label} stars` })}
            position={{ x, y }}
          />
        ))}
      </PictureMap>
    );
  };

/** Without all names, only the last place has one, as nothing is beside it. */
const showPlaces = (showNames: boolean) =>
  function Places() {
    return (
      <PictureMap>
        {['Corner café', 'Garden café', 'Station café'].map((name, index) => (
          <PlaceMarker
            key={name}
            name={name}
            showName={showNames || index === 2}
            icon={<LocalCafeIcon />}
            position={{ x: 50 + index * 46, y: 128 + index * 12 }}
          />
        ))}
      </PictureMap>
    );
  };

const showLibraries = (chosen?: string) =>
  function Libraries() {
    return (
      <PictureMap>
        {[
          ['Harbor', 60, 100],
          ['City', 170, 170],
          ['Park', 80, 250],
        ].map(([name, x, y]) => (
          <MapMarker key={name} hasOutline label={String(name)} isSelected={name === chosen} position={{ x: Number(x), y: Number(y) }} />
        ))}
      </PictureMap>
    );
  };

const showDoor = (x: number, y: number) =>
  function Door() {
    return (
      <PictureMap>
        <PlaceMarker kind="entrance" name="Door" namePlacement="bottom" position={{ x: 212, y: 176 }} />
        <MapMarker hasOutline label="Library" position={{ x, y }} />
      </PictureMap>
    );
  };

const showName = (label: string) =>
  function Name() {
    return (
      <PictureMap>
        <MapMarker hasOutline label={label} position={{ x: 130, y: 130 }} />
      </PictureMap>
    );
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: showCafes(3), reason: 'The best places stand out, and the map stays in view.' },
    dont: { show: showCafes(CAFES.length), reason: 'So many markers hide the map and each other.' },
  },
  {
    isFull: true,
    do: { show: showLibraries('City'), reason: 'The place people chose is larger, so they find it again.' },
    dont: { show: showLibraries(), reason: 'All look alike, and people lose the one they chose.' },
  },
  {
    isFull: true,
    do: { show: showDoor(212, 158), reason: 'It points at the door, so people arrive at the right side.' },
    dont: { show: showDoor(140, 158), reason: 'It points at the middle of the block, and people have to look for the door.' },
  },
  {
    isFull: true,
    do: { show: showPlaces(false), reason: 'When names run into each other, leave them out first. The pictures are enough.' },
    dont: { show: showPlaces(true), reason: 'The names run into each other, and people can read none.' },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <PictureMap>
          <MapMarker hasOutline label="Library" position={{ x: 70, y: 130 }} />
          <MapMarker
            hasOutline
            icon={<LocalFireDepartmentIcon />}
            aria-label="Fire station"
            position={{ x: 180, y: 130 }}
          />
        </PictureMap>
      ),
      reason: 'A word or a picture tells the places apart.',
    },
    dont: {
      show: () => (
        <PictureMap>
          <MapMarker hasOutline icon={<FlagIcon />} aria-label="Library" position={{ x: 70, y: 130 }} />
          <MapMarker
            hasOutline
            icon={<FlagIcon />}
            aria-label="Fire station"
            colors={{ background: 'var(--color-action-destructive)', text: 'var(--color-text-inverse)' }}
            position={{ x: 180, y: 130 }}
          />
        </PictureMap>
      ),
      reason: 'Only the color says that the second one is something else.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Names: [
    {
      isFull: true,
      do: { show: showName('City library'), reason: 'People see the same name on the door.' },
      dont: { show: showName('Pickup point 2'), reason: 'Nobody finds a number on the street.' },
    },
  ],
};
