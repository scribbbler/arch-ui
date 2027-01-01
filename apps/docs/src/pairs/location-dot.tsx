import React from 'react';
import { PedalBikeIcon } from '@superuikit/icons/PedalBikeIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../packages/components/src/Card';
import { Inline } from '../../../../packages/components/src/Inline';
import { LocationDot, type LocationDotProps } from '../../../../packages/components/src/LocationDot';
import { MapControls } from '../../../../packages/components/src/MapControls';
import { MapLabel } from '../../../../packages/components/src/MapLabel';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import type { Pair } from '../components/Pairs';

const showDot = (dot: LocationDotProps, words?: string) =>
  function OneDot() {
    return (
      <PictureMap>
        {words && <MapLabel text={words} position={{ x: 140, y: 150 }} />}
        <LocationDot position={{ x: 140, y: 170 }} {...dot} />
      </PictureMap>
    );
  };

const FRIENDS = [
  { name: 'Mia', x: 70, y: 90 },
  { name: 'Leo', x: 190, y: 80 },
  { name: 'Ana', x: 220, y: 170 },
  { name: 'Ben', x: 80, y: 240 },
];

const BikeRacks = ({ hasButton }: { hasButton: boolean }) => (
  <PictureMap>
    <MapMarker hasOutline icon={<PedalBikeIcon />} aria-label="Bike racks" position={{ x: 92, y: 96 }} />
    <MapMarker hasOutline icon={<PedalBikeIcon />} aria-label="More bike racks" position={{ x: 200, y: 96 }} />
    {hasButton && <MapControls corner="bottom-end" onLocate={() => {}} />}
  </PictureMap>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: showDot({ accuracyRadius: 60 }), reason: 'The wide circle says that people are somewhere in here.' },
    dont: { show: showDot({}), reason: 'A dot alone looks exact, even when it’s in the river.' },
  },
  {
    isFull: true,
    do: {
      show: showDot({ isLost: true }, 'Your last known place'),
      reason: 'The signal is gone. The hollow dot and the words say that this is old.',
    },
    dont: { show: showDot({}), reason: 'The dot stands still, as if all was well. An old place can mislead.' },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: () => <BikeRacks hasButton />, reason: 'People press the button first, so they know why the browser asks.' },
    dont: {
      show: () => (
        <div className="docs-guidance__over">
          <BikeRacks hasButton={false} />
          <Card>
            <CardBody>
              <Stack gap="spacing-component-medium">
                <Paragraph>This site wants to know your location</Paragraph>
                <Inline gap="spacing-component-small">
                  <Button kind="secondary" size="small">
                    Block
                  </Button>
                  <Button kind="secondary" size="small">
                    Allow
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        </div>
      ),
      reason: 'It asks as soon as the page opens. Many people say no, and it’s hard to undo.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <PictureMap>
          {FRIENDS.map(({ name, x, y }) => (
            <MapMarker key={name} hasOutline label={name} position={{ x, y }} />
          ))}
          <LocationDot position={{ x: 140, y: 150 }} />
        </PictureMap>
      ),
      reason: 'There is one dot, and it’s you. Friends get a marker with their name.',
    },
    dont: {
      show: () => (
        <PictureMap>
          {FRIENDS.map(({ name, x, y }) => (
            <LocationDot key={name} labels={{ here: `${name} is here` }} position={{ x, y }} />
          ))}
          <LocationDot position={{ x: 140, y: 150 }} />
        </PictureMap>
      ),
      reason: 'Five dots, and nobody can tell which one they are.',
    },
  },
] satisfies Pair[];
