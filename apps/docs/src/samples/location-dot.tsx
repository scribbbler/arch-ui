/* The live examples on the page of Location dot. */
import React, { useState } from 'react';
import { announce } from '../../../../packages/components/src/announcer';
import { Button } from '../../../../packages/components/src/Button';
import { LocationDot } from '../../../../packages/components/src/LocationDot';
import { MapLabel } from '../../../../packages/components/src/MapLabel';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { MapRoute } from '../../../../packages/components/src/MapRoute';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';

const NAMES = [
  { name: 'Dot', x: 50, y: 140 },
  { name: 'Accuracy circle', x: 160, y: 140 },
  { name: 'Heading', x: 275, y: 140 },
  { name: 'Arrow', x: 100, y: 280 },
  { name: 'Lost', x: 230, y: 280 },
];

/** Every look, with its name under it. In an app there is only one dot. */
export function DotLooks(): React.ReactElement {
  return (
    <PictureMap>
      <LocationDot position={{ x: 50, y: 70 }} />
      <LocationDot position={{ x: 160, y: 70 }} accuracyRadius={44} />
      <LocationDot position={{ x: 275, y: 70 }} heading={60} />
      <LocationDot position={{ x: 100, y: 210 }} kind="arrow" heading={60} />
      <LocationDot position={{ x: 230, y: 210 }} isLost />
      {NAMES.map(({ name, x, y }) => (
        <MapLabel key={name} text={name} placement="center" position={{ x, y }} />
      ))}
    </PictureMap>
  );
}

const WAY = [
  { x: 92, y: 60 },
  { x: 92, y: 236 },
  { x: 236, y: 236 },
];

const STEPS = [
  { at: { x: 92, y: 60 }, heading: 180, words: 'You are on Park Street.' },
  { at: { x: 92, y: 164 }, heading: 180, words: 'You are on the bridge.' },
  { at: { x: 160, y: 236 }, heading: 90, words: 'You are on Mill Lane. The library is on this street.' },
];

/** Someone walks to the library. The street stands below the map in words. */
export function WalkToTheLibrary(): React.ReactElement {
  const [index, setIndex] = useState(0);
  const { at, heading, words } = STEPS[index];
  const walkOn = () => {
    const next = (index + 1) % STEPS.length;
    setIndex(next);
    /* The dot moves without a sound. */
    announce(STEPS[next].words);
  };
  return (
    <Stack gap="spacing-component-medium">
      <PictureMap>
        <MapRoute points={WAY} />
        <MapMarker hasOutline label="Library" position={{ x: 236, y: 236 }} />
        <LocationDot kind="arrow" size="large" heading={heading} position={at} />
      </PictureMap>
      <Paragraph>{words}</Paragraph>
      <Button kind="secondary" onClick={walkOn}>
        {index === STEPS.length - 1 ? 'Start again' : 'Walk on'}
      </Button>
    </Stack>
  );
}
