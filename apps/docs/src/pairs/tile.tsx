import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Tile, type TileProps } from '../../../../packages/components/src/Tile';
import { TileGroup } from '../../../../packages/components/src/TileGroup';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/tile.css';

const nothing = () => {};

/** Tiles below each other, or beside each other in a narrow box. */
function Tiles({ tiles, columns = 1 }: { tiles: (string | TileProps)[]; columns?: number }): React.ReactElement {
  return (
    <Grid columns={columns} gap="spacing-component-small">
      {tiles.map((tile) => {
        const props = typeof tile === 'string' ? { label: tile } : tile;
        return <Tile key={String(props.label)} value={String(props.label)} {...props} />;
      })}
    </Grid>
  );
}

/* ─── What the marks say ─────────────────────────────────────────────────────── */

const INTERESTS = ['Museums', 'Parks', 'Food'];

function WithSquares(): React.ReactElement {
  return (
    <TileGroup legend="What do you want to see?" multiple defaultValue={['Parks']}>
      <Tiles tiles={INTERESTS} />
    </TileGroup>
  );
}

function WithoutMarks(): React.ReactElement {
  return (
    <TileGroup legend="What do you want to see?">
      <Grid gap="spacing-component-small">
        {INTERESTS.map((name) => (
          <Tile key={name} label={name} defaultSelected={name === 'Parks'} />
        ))}
      </Grid>
    </TileGroup>
  );
}

/* ─── One tile and the others ────────────────────────────────────────────────── */

const showMeals = (chosen: string[], dinner?: string) =>
  function Meals() {
    return (
      <TileGroup legend="Meals at the hotel" multiple defaultValue={chosen}>
        <Tiles tiles={['Breakfast', 'Lunch', { label: 'Dinner', description: dinner }]} />
      </TileGroup>
    );
  };

/* ─── Pictures ───────────────────────────────────────────────────────────────── */

function Picture({ isStretched = false }: { isStretched?: boolean }): React.ReactElement {
  const lake = useBaseUrl('/img/components/landscape.svg');
  return (
    <TileGroup legend="Cover photo" defaultValue="lake">
      <Tile
        value="lake"
        label="Lake"
        media={<img src={lake} alt="" className={isStretched ? 'docs-tile-stretched' : undefined} />}
        mediaPlacement="cover"
      />
    </TileGroup>
  );
}

/* ─── In a row ───────────────────────────────────────────────────────────────── */

const showRow = (isEven: boolean) =>
  function Row() {
    return (
      <div className={`docs-tile-row${isEven ? ' docs-tile-row--even' : ''}`}>
        <div>
          {['By post', 'By bike', 'In a shop', 'By email'].map((name) => (
            <Tile key={name} label={name} onClick={nothing} />
          ))}
        </div>
      </div>
    );
  };

const showWays = (columns: number) =>
  function Ways() {
    return (
      <TileGroup legend="Delivery">
        <Tiles columns={columns} tiles={['Standard', 'Express', 'Collect', 'Locker']} />
      </TileGroup>
    );
  };

const showPlans = (value?: string) =>
  function Plans() {
    return (
      <TileGroup legend="How do you want to pay?" defaultValue={value}>
        <Tiles
          tiles={[
            { label: 'Monthly', description: '€5 a month' },
            { label: 'Yearly', description: '€48 a year' },
          ]}
        />
      </TileGroup>
    );
  };

const showPlaces = (places: string[]) =>
  function Places() {
    return (
      <TileGroup legend="Delivery">
        <Tiles tiles={places} />
      </TileGroup>
    );
  };

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Choice: [
    {
      isFull: true,
      do: { show: () => <WithSquares />, reason: 'Squares say: pick as many as you like.' },
      dont: { show: () => <WithoutMarks />, reason: 'Without a mark, people think that one is all they get.' },
    },
    {
      isFull: true,
      do: { show: showPlaces(['At home', 'In a shop']), reason: 'Two tiles are a choice.' },
      dont: { show: showPlaces(['At home']), reason: 'With only one, there is nothing to choose. Say it as text.' },
    },
    {
      isFull: true,
      do: { show: showMeals(['Breakfast', 'Dinner']), reason: 'Each tile stands for itself. Press one, and only that one changes.' },
      dont: {
        show: showMeals(['Dinner'], 'Turns off breakfast and lunch'),
        reason: 'One press takes away two other choices. Squares promise that this never happens.',
      },
    },
    {
      isFull: true,
      do: { show: showPlans(), reason: 'People choose what they pay.' },
      dont: { show: showPlans('Yearly'), reason: 'The expensive one is already on, and some people won’t notice.' },
    },
  ],
  'Picture shape': [
    {
      isFull: true,
      do: { show: () => <Picture />, reason: 'The picture is cut to fit, and still looks right.' },
      dont: { show: () => <Picture isStretched />, reason: 'It is pulled wide to fit, so the sun is an egg.' },
    },
  ],
  Placement: [
    {
      isFull: true,
      do: { show: showWays(2), reason: 'Two in a row leave room for the words.' },
      dont: { show: showWays(4), reason: 'Four in a row on a phone break every word.' },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showRow(false), reason: 'Half of the next tile says that there is more.' },
      dont: { show: showRow(true), reason: 'The second tile ends right at the edge, so it looks like the last one.' },
      hasBox: true,
    },
  ],
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function Days({ legend }: { legend: string }): React.ReactElement {
  const [chosen, setChosen] = useState(['Monday', 'Thursday']);
  return (
    <TileGroup legend={legend} multiple value={chosen} onChange={(next) => next.length <= 2 && setChosen(next)}>
      <Tiles tiles={DAYS} />
    </TileGroup>
  );
}

const showSpeeds = (express: string) =>
  function Speeds() {
    return (
      <TileGroup legend="How fast?">
        <Tiles
          tiles={[
            { label: 'Express', description: express },
            { label: 'Standard', description: '3 to 5 days, free' },
          ]}
        />
      </TileGroup>
    );
  };

const showRooms = (reason?: string) =>
  function Rooms() {
    return (
      <TileGroup legend="Room">
        <Tiles
          tiles={[
            { label: 'Garden room', description: '6 seats' },
            { label: 'Corner room', description: '4 seats' },
            { label: 'Large room', description: reason ?? '12 seats', disabled: true },
          ]}
        />
      </TileGroup>
    );
  };

export const content: PairGroups = {
  'The question': [
    {
      isFull: true,
      do: { show: () => <Days legend="Which days suit you? Pick up to two." />, reason: 'People know it before they start.' },
      dont: {
        show: () => <Days legend="Which days suit you?" />,
        reason: 'People find out only when a third day doesn’t work.',
      },
    },
  ],
  'Labels and descriptions': [
    {
      isFull: true,
      do: { show: showSpeeds('Tomorrow, €6'), reason: 'One useful detail in each, about the same length.' },
      dont: {
        show: showSpeeds('We send it tonight, and it arrives tomorrow before 6 PM, also on Saturdays. This costs €6.'),
        reason: 'One tile tells a whole story, and the other looks empty.',
      },
    },
  ],
  'Tiles people can’t pick': [
    {
      isFull: true,
      do: { show: showRooms('Full until Monday'), reason: 'People can plan for Tuesday.' },
      dont: { show: showRooms(), reason: 'A pale tile only says no.' },
    },
  ],
};
