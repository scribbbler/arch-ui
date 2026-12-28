import React from 'react';
import { MapLabel } from '../../../../packages/components/src/MapLabel';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { MapRoute, type MapRouteVariant } from '../../../../packages/components/src/MapRoute';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import type { Pair } from '../components/Pairs';

const START = { x: 40, y: 96 };
const LIBRARY = { x: 236, y: 236 };
const RIVER = [START, { x: 92, y: 96 }, { x: 92, y: 236 }, LIBRARY];
const SHOPS = [START, { x: 236, y: 96 }, LIBRARY];

const showWays = (shops: MapRouteVariant, hasLabels: boolean) =>
  function Ways() {
    return (
      <PictureMap>
        <MapRoute variant={shops} points={SHOPS} onClick={() => {}} />
        <MapRoute points={RIVER} onClick={() => {}} />
        <MapMarker hasOutline label="Library" position={LIBRARY} />
        {hasLabels && (
          <>
            <MapLabel text="12 min" position={{ x: 92, y: 186 }} isSelected onClick={() => {}} />
            <MapLabel text="15 min" position={{ x: 170, y: 96 }} onClick={() => {}} />
          </>
        )}
      </PictureMap>
    );
  };

const showWalk = (points: typeof RIVER) =>
  function Walk() {
    return (
      <PictureMap>
        <MapRoute points={points} />
        <MapMarker hasOutline label="Library" position={LIBRARY} />
      </PictureMap>
    );
  };

const Walk = showWalk(RIVER);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: showWays('other', true), reason: 'The chosen way is thick and on top, and the other one is quiet.' },
    dont: { show: showWays('chosen', true), reason: 'Two equal lines, and nobody knows which one to follow.' },
  },
  {
    isFull: true,
    do: { show: showWays('other', true), reason: 'Each way has a label. It says how long it takes, and is easy to press.' },
    dont: { show: showWays('other', false), reason: 'People have to hit a thin line, and don’t know why they would.' },
  },
  {
    isFull: true,
    do: { show: showWalk(RIVER), reason: 'The line follows the streets, so people know where to turn.' },
    dont: { show: showWalk([START, LIBRARY]), reason: 'It goes straight through houses and the river.' },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Walk />
          <Paragraph>Right at the bakery, then over the bridge.</Paragraph>
        </Stack>
      ),
      reason: 'The words help people who can’t see the line, or don’t look at the screen while they walk.',
    },
    dont: { show: showWalk(RIVER), reason: 'Only a line. For people who can’t see it, there is no way at all.' },
  },
] satisfies Pair[];
