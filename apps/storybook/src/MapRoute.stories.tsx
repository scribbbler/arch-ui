import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { getMapRoutePoint, LocationDot, MapLabel, MapMarker, MapRoute, PlaceMarker } from '@superuikit/components';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const river = [{ x: 40, y: 96 }, { x: 92, y: 96 }, { x: 92, y: 236 }, { x: 236, y: 236 }, { x: 300, y: 236 }];
const town = [{ x: 40, y: 96 }, { x: 236, y: 96 }, { x: 300, y: 96 }, { x: 300, y: 236 }];
const done = [{ x: 10, y: 20 }, { x: 40, y: 20 }, { x: 40, y: 96 }];

const meta = {
  title: 'Maps/MapRoute',
  component: MapRoute,
  args: { points: river },
  argTypes: { variant: { control: 'select', options: ['chosen', 'other', 'done'] }, points: { control: false } },
} satisfies Meta<typeof MapRoute>;

export default meta;
type Story = StoryObj<typeof meta>;

const Routes = () => {
  const [chosen, setChosen] = useState('river');
  const routes = [
    { id: 'river', points: river, text: '12 min', detail: 'By the river' },
    { id: 'town', points: town, text: '15 min', detail: 'Past the shops' },
  ].sort((a, b) => Number(a.id === chosen) - Number(b.id === chosen));
  return (
    <>
      <MapRoute points={done} variant="done" />
      {routes.map(({ id, points, text, detail }) => (
        <MapRoute
          key={id}
          points={points}
          variant={id === chosen ? 'chosen' : 'other'}
          label={`${detail}, ${text}`}
          onClick={() => setChosen(id)}
        />
      ))}
      <PlaceMarker name="Bus stop" size="small" showName={false} position={{ x: 10, y: 20 }} />
      <LocationDot position={{ x: 40, y: 96 }} heading={90} />
      <MapMarker hasOutline label="Office" position={{ x: 300, y: 236 }} />
      {routes.map(({ id, points, text, detail }) => (
        <MapLabel
          key={id}
          text={text}
          detail={detail}
          position={getMapRoutePoint(points, 0.4)}
          isSelected={id === chosen}
          onClick={() => setChosen(id)}
        />
      ))}
    </>
  );
};

export const OnALightMap: Story = { render: () => <PictureMap tone="light"><Routes /></PictureMap> };
export const OnADarkMap: Story = { render: () => <PictureMap tone="dark"><Routes /></PictureMap> };
