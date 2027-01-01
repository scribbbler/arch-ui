import React from 'react';
import { DirectionsBusIcon } from '@superuikit/icons/DirectionsBusIcon';
import { PrintIcon } from '@superuikit/icons/PrintIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { StraightenIcon } from '@superuikit/icons/StraightenIcon';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { MapControls } from '../../../../packages/components/src/MapControls';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import type { Pair } from '../components/Pairs';

const zoom = { onZoomIn: () => {}, onZoomOut: () => {} };

const TOOLS = [
  { name: 'Bus lines', icon: <DirectionsBusIcon /> },
  { name: 'Measure', icon: <StraightenIcon /> },
  { name: 'Share', icon: <ShareIcon /> },
  { name: 'Print', icon: <PrintIcon /> },
];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <PictureMap>
          <MapControls corner="bottom-end" {...zoom} />
        </PictureMap>
      ),
      reason: 'Plus and minus work for everyone.',
    },
    dont: {
      show: () => <PictureMap />,
      reason: 'Without buttons, people have to pinch or scroll. Not everyone can.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <PictureMap>
          <MapControls corner="bottom-end" onLocate={() => {}} {...zoom} />
        </PictureMap>
      ),
      reason: 'Three buttons for what people do most. The map stays in view.',
    },
    dont: {
      show: () => (
        <PictureMap>
          <MapControls corner="top-start" labels={{ controls: 'Tools' }}>
            {TOOLS.map(({ name, icon }) => (
              <Button key={name} kind="tertiary" shape="square" aria-label={name}>
                {icon}
              </Button>
            ))}
          </MapControls>
          <MapControls corner="bottom-end" onLayersClick={() => {}} onLocate={() => {}} {...zoom} />
        </PictureMap>
      ),
      reason: 'Eight buttons cover the map, and people have to search for the right one.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <FormControl>
            <FormLabel>Or type an address</FormLabel>
            <Input />
          </FormControl>
          <PictureMap>
            <MapControls corner="bottom-end" onLocate={() => {}} locateStatus="denied" />
          </PictureMap>
        </Stack>
      ),
      reason: 'People who don’t share where they are can type an address. The icon says that it’s off.',
    },
    dont: {
      show: () => (
        <PictureMap>
          <MapControls corner="bottom-end" onLocate={() => {}} />
        </PictureMap>
      ),
      reason: 'They press the button, nothing happens, and there is no other way.',
    },
  },
] satisfies Pair[];
