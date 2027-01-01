/* The live examples on the page of Map labels. */
import React, { useState } from 'react';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { Grid } from '../../../../packages/components/src/Grid';
import { MapLabel } from '../../../../packages/components/src/MapLabel';
import { MapRoute } from '../../../../packages/components/src/MapRoute';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';

/** Two ways that people can choose, and the name of an area. */
export function TwoWays(): React.ReactElement {
  const [chosen, setChosen] = useState('river');
  const choose = (id: string) => ({ isSelected: chosen === id, onClick: () => setChosen(id) });
  return (
    <PictureMap>
      <MapLabel
        text="12 min"
        detail="By the river"
        icon={<DirectionsWalkIcon />}
        position={{ x: 92, y: 180 }}
        {...choose('river')}
      />
      <MapLabel
        text="15 min"
        detail="Past the shops"
        icon={<DirectionsWalkIcon />}
        position={{ x: 236, y: 90 }}
        {...choose('shops')}
      />
      <MapLabel text="Park" placement="center" position={{ x: 290, y: 280 }} />
    </PictureMap>
  );
}

export function Spots(): React.ReactElement {
  return (
    <PictureMap>
      <MapLabel text="Side door" spot="square" position={{ x: 76, y: 110 }} />
      <MapLabel text="Ticket office" spot="circle" placement="right" position={{ x: 140, y: 200 }} />
    </PictureMap>
  );
}

export function MoreInALabel(): React.ReactElement {
  return (
    <PictureMap>
      <MapLabel
        text="25 min"
        detail="By bike"
        endEnhancer={<ChevronRightIcon />}
        position={{ x: 90, y: 130 }}
      />
      <MapLabel
        text="Closed"
        detail="Till May"
        spot="circle"
        colors={{ background: '#7A1F1F', text: '#FFFFFF' }}
        position={{ x: 230, y: 220 }}
      />
    </PictureMap>
  );
}

const WAYS = [
  {
    id: 'river',
    text: '12 min',
    detail: 'By the river',
    points: [{ x: 40, y: 96 }, { x: 92, y: 96 }, { x: 92, y: 236 }, { x: 236, y: 236 }],
    at: { x: 92, y: 190 },
  },
  {
    id: 'shops',
    text: '15 min',
    detail: 'Past the shops',
    points: [{ x: 40, y: 96 }, { x: 236, y: 96 }, { x: 236, y: 236 }],
    at: { x: 180, y: 96 },
  },
];

/** The same two ways next to the map and on it. */
export function ChooseAWay({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [chosen, setChosen] = useState('river');
  const sorted = [...WAYS].sort((a, b) => Number(a.id === chosen) - Number(b.id === chosen));
  const map = (
    <PictureMap>
      {sorted.map(({ id, points }) => (
        <MapRoute key={id} points={points} variant={id === chosen ? 'chosen' : 'other'} onClick={() => setChosen(id)} />
      ))}
      {WAYS.map(({ id, text, detail, at }) => (
        <MapLabel
          key={id}
          text={text}
          detail={detail}
          position={at}
          isSelected={id === chosen}
          onClick={() => setChosen(id)}
        />
      ))}
    </PictureMap>
  );
  const list = (
    <RadioGroup
      legend="Which way do you want to walk?"
      name={isNarrow ? 'narrow-way' : 'wide-way'}
      value={chosen}
      onChange={setChosen}
    >
      {WAYS.map(({ id, text, detail }) => (
        <Radio key={id} value={id}>
          {detail}, {text}
        </Radio>
      ))}
    </RadioGroup>
  );
  return isNarrow ? (
    <Stack gap="spacing-component-large">
      {map}
      {list}
    </Stack>
  ) : (
    <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
      {list}
      {map}
    </Grid>
  );
}
