import React from 'react';
import { MapLabel, type MapLabelProps } from '../../../../packages/components/src/MapLabel';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { MapRoute } from '../../../../packages/components/src/MapRoute';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import type { Pair, PairGroups } from '../components/Pairs';

const START = { x: 40, y: 96 };
const RIVER = [START, { x: 92, y: 96 }, { x: 92, y: 236 }, { x: 236, y: 236 }];
const SHOPS = [START, { x: 236, y: 96 }, { x: 236, y: 236 }];

type Words = Pick<MapLabelProps, 'text' | 'detail'>;

/** Two ways to the library, each with its label. */
const showWays = (river: Words, shops: Words) =>
  function Ways() {
    return (
      <PictureMap>
        <MapRoute variant="other" points={SHOPS} />
        <MapRoute points={RIVER} />
        <MapMarker hasOutline label="Library" position={{ x: 236, y: 236 }} />
        <MapLabel {...river} position={{ x: 92, y: 186 }} />
        <MapLabel {...shops} position={{ x: 170, y: 96 }} />
      </PictureMap>
    );
  };

const showLabel = (label: Words, spot?: MapLabelProps['spot']) =>
  function OneLabel() {
    return (
      <PictureMap>
        <MapLabel {...label} spot={spot} position={{ x: 150, y: 170 }} />
      </PictureMap>
    );
  };

const CAFES = [
  ['Corner café', 70, 80],
  ['Garden café', 116, 98],
  ['Station café', 170, 84],
  ['Blue café', 92, 128],
  ['Mill café', 150, 140],
  ['Park café', 206, 126],
  ['River café', 120, 176],
  ['Old café', 180, 190],
  ['Bridge café', 226, 170],
] as const;

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: showWays({ text: '12 min' }, { text: '18 min' }),
      reason: 'Two ways and two labels. People see at once what they can choose.',
    },
    dont: {
      show: () => (
        <PictureMap>
          {CAFES.map(([text, x, y]) => (
            <MapLabel key={text} text={text} position={{ x, y }} />
          ))}
        </PictureMap>
      ),
      reason: 'Nine labels lie on top of each other, and hide the map.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Length: [
    {
      isFull: true,
      do: {
        show: showLabel({ text: '12 min', detail: 'By the river' }),
        reason: 'Three words or so in a line, and two lines at most.',
      },
      dont: {
        show: showLabel({ text: 'Follow the river until you see the library' }),
        reason: 'The sentence is cut off, and people miss the end.',
      },
    },
    {
      isFull: true,
      do: { show: showLabel({ text: 'Closed on Monday' }, 'circle'), reason: 'Only the words people need, without a period.' },
      dont: {
        show: showLabel({ text: 'It is closed on Monday.' }, 'circle'),
        reason: 'Small words and a period make it longer, and say nothing more.',
      },
    },
    {
      isFull: true,
      do: { show: showLabel({ text: '12 min' }), reason: 'One piece of news is quick to read.' },
      dont: {
        show: showLabel({ text: '12 min, two stops', detail: 'Busy, no seats, wet' }),
        reason: 'All of this fits better in a list next to the map.',
      },
    },
  ],
  'First words': [
    {
      isFull: true,
      do: { show: showWays({ text: '12 min' }, { text: '18 min' }), reason: 'It starts with what helps people choose.' },
      dont: { show: showWays({ text: 'Route 1' }, { text: 'Route 2' }), reason: 'Both start the same, and a number says nothing about the way.' },
    },
  ],
  Times: [
    {
      isFull: true,
      do: { show: showLabel({ text: '12 min' }), reason: 'Whole minutes are enough to plan with.' },
      dont: { show: showLabel({ text: '11 min 48 s' }), reason: 'Nobody walks to the second.' },
    },
  ],
  Places: [
    {
      isFull: true,
      do: { show: showLabel({ text: 'North door' }, 'square'), reason: 'People find the right door of a large station.' },
      dont: { show: showLabel({ text: 'Entrance' }, 'square'), reason: 'A station has many. Which one is this?' },
    },
  ],
};
