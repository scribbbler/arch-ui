/* The live examples on the page of Map routes. */
import React, { useState } from 'react';
import { Grid } from '../../../../packages/components/src/Grid';
import { List } from '../../../../packages/components/src/List';
import { LocationDot } from '../../../../packages/components/src/LocationDot';
import { MapLabel } from '../../../../packages/components/src/MapLabel';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { getMapRoutePoint, MapRoute, type MapRouteVariant } from '../../../../packages/components/src/MapRoute';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';

const YOU = { x: 40, y: 96 };
const LIBRARY = { x: 236, y: 236 };

const WAYS = [
  {
    id: 'river',
    text: '12 min',
    detail: 'By the river',
    points: [YOU, { x: 92, y: 96 }, { x: 92, y: 236 }, LIBRARY],
    steps: ['Right at the bakery', 'Over the bridge', 'Left at the park, to the end of the street'],
  },
  {
    id: 'shops',
    text: '15 min',
    detail: 'Past the shops',
    points: [YOU, { x: 236, y: 96 }, LIBRARY],
    steps: ['Straight on, past the shops', 'Right at the post office', 'Over the bridge, to the end of the street'],
  },
];

/** A line in a table. */
export function Way({ variant }: { variant: MapRouteVariant }): React.ReactElement {
  return (
    <div className="docs-variants__drawing">
      <MapRoute
        variant={variant}
        points={[
          { x: 12, y: 60 },
          { x: 60, y: 60 },
          { x: 60, y: 20 },
          { x: 130, y: 20 },
        ]}
      />
    </div>
  );
}

interface TwoRoutesProps {
  chosen: string;
  onChoose: (id: string) => void;
}

function TwoRoutes({ chosen, onChoose }: TwoRoutesProps): React.ReactElement {
  /* The chosen line comes last, so it lies on top. */
  const sorted = [...WAYS].sort((a, b) => Number(a.id === chosen) - Number(b.id === chosen));
  return (
    <PictureMap>
      <MapRoute variant="done" points={[{ x: 12, y: 20 }, { x: 40, y: 20 }, YOU]} />
      {sorted.map(({ id, points }) => (
        <MapRoute key={id} points={points} variant={id === chosen ? 'chosen' : 'other'} onClick={() => onChoose(id)} />
      ))}
      <LocationDot position={YOU} />
      <MapMarker hasOutline label="Library" position={LIBRARY} />
      {WAYS.map(({ id, text, detail, points }) => (
        <MapLabel
          key={id}
          text={text}
          detail={detail}
          position={getMapRoutePoint(points, 0.4)}
          isSelected={id === chosen}
          onClick={() => onChoose(id)}
        />
      ))}
    </PictureMap>
  );
}

export function WayToTheLibrary(): React.ReactElement {
  const [chosen, setChosen] = useState('river');
  return <TwoRoutes chosen={chosen} onChoose={setChosen} />;
}

/** The map with the same way in words. */
export function WayWithSteps({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [chosen, setChosen] = useState('river');
  const way = WAYS.find(({ id }) => id === chosen) ?? WAYS[0];
  const map = <TwoRoutes chosen={chosen} onChoose={setChosen} />;
  const steps = (
    <Stack gap="spacing-component-medium">
      <Paragraph>
        {way.detail}, {way.text}
      </Paragraph>
      <List variant="number">
        {way.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </List>
    </Stack>
  );
  return isNarrow ? (
    <Stack gap="spacing-component-large">
      {map}
      {steps}
    </Stack>
  ) : (
    <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
      {steps}
      {map}
    </Grid>
  );
}
