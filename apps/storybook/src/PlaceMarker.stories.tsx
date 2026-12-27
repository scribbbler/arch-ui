import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { PlaceMarker } from '@superuikit/components';
import { DirectionsBusIcon } from '@superuikit/icons/DirectionsBusIcon';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { StorefrontIcon } from '@superuikit/icons/StorefrontIcon';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const meta = {
  title: 'Maps/PlaceMarker',
  component: PlaceMarker,
  args: { name: 'Flower shop' },
  argTypes: {
    kind: { control: 'select', options: ['place', 'entrance'] },
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    namePlacement: { control: 'select', options: ['top', 'bottom', 'start', 'end'] },
    icon: { control: false },
  },
} satisfies Meta<typeof PlaceMarker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Entrance: Story = { args: { kind: 'entrance', name: 'North door' } };

/** Names stand on the other side in right-to-left, so the places are mirrored too. Otherwise the names overlap. */
const Places = ({ isRtl }: { isRtl: boolean }) => {
  const at = (x: number, y: number) => ({ x: isRtl ? 330 - x : x, y });
  const [chosen, setChosen] = useState('Café');
  const choose = (name: string) => ({ isSelected: chosen === name, onClick: () => setChosen(name) });
  return (
    <>
      <PlaceMarker name="Flower shop" icon={<StorefrontIcon />} position={at(40, 40)} {...choose('Flower shop')} />
      <PlaceMarker name="Café" icon={<LocalCafeIcon />} position={at(200, 44)} {...choose('Café')} />
      <PlaceMarker name="River stop" icon={<DirectionsBusIcon />} namePlacement="bottom" position={at(70, 110)} {...choose('River stop')} />
      <PlaceMarker name="Old mill" size="large" namePlacement="top" position={at(160, 140)} />
      <PlaceMarker kind="entrance" name="North door" position={at(230, 120)} {...choose('North door')} />
      <PlaceMarker kind="entrance" name="Yard door" size="large" namePlacement="start" position={at(290, 180)} />
      <PlaceMarker size="small" name="Bridge" position={at(40, 230)} />
      <PlaceMarker size="small" name="Park" isSelected position={at(130, 230)} />
      <PlaceMarker size="small" kind="entrance" name="Back door" position={at(210, 230)} />
    </>
  );
};

export const OnALightMap: Story = { render: (_, { globals }) => <PictureMap tone="light"><Places isRtl={globals.direction === 'rtl'} /></PictureMap> };
export const OnADarkMap: Story = { render: (_, { globals }) => <PictureMap tone="dark"><Places isRtl={globals.direction === 'rtl'} /></PictureMap> };
