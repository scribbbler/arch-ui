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

const Places = () => {
  const [chosen, setChosen] = useState('Café');
  const choose = (name: string) => ({ isSelected: chosen === name, onClick: () => setChosen(name) });
  return (
    <>
      <PlaceMarker name="Flower shop" icon={<StorefrontIcon />} position={{ x: 40, y: 40 }} {...choose('Flower shop')} />
      <PlaceMarker name="Café" icon={<LocalCafeIcon />} position={{ x: 200, y: 44 }} {...choose('Café')} />
      <PlaceMarker name="River stop" icon={<DirectionsBusIcon />} namePlacement="bottom" position={{ x: 70, y: 110 }} {...choose('River stop')} />
      <PlaceMarker name="Old mill" size="large" namePlacement="top" position={{ x: 160, y: 140 }} />
      <PlaceMarker kind="entrance" name="North door" position={{ x: 230, y: 120 }} {...choose('North door')} />
      <PlaceMarker kind="entrance" name="Yard door" size="large" namePlacement="start" position={{ x: 290, y: 180 }} />
      <PlaceMarker size="small" name="Bridge" position={{ x: 40, y: 230 }} />
      <PlaceMarker size="small" name="Park" isSelected position={{ x: 130, y: 230 }} />
      <PlaceMarker size="small" kind="entrance" name="Back door" position={{ x: 210, y: 230 }} />
    </>
  );
};

export const OnALightMap: Story = { render: () => <PictureMap tone="light"><Places /></PictureMap> };
export const OnADarkMap: Story = { render: () => <PictureMap tone="dark"><Places /></PictureMap> };
