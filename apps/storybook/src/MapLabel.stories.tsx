import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MapLabel, Slider, type MapLabelPlacement } from '@superuikit/components';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const placements: MapLabelPlacement[] = [
  'top', 'top-left', 'top-right', 'bottom', 'bottom-left', 'bottom-right', 'left', 'right', 'center',
];

const meta = {
  title: 'Maps/MapLabel',
  component: MapLabel,
  args: { text: '12 min', detail: 'By the river' },
  argTypes: {
    placement: { control: 'select', options: placements },
    position: { control: false },
    icon: { control: false },
  },
} satisfies Meta<typeof MapLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const spots = placements.map((placement, i) => ({
  placement,
  position: { x: placement === 'center' ? 300 : [50, 190, 230][i % 3], y: [60, 160, 260][Math.floor(i / 3)] },
}));

const Sides = () => (
  <>
    {spots.map(({ placement, position }, i) => (
      <MapLabel key={placement} text={placement} placement={placement} position={position} isSelected={i % 2 === 1} />
    ))}
  </>
);

export const OnALightMap: Story = { render: () => <PictureMap tone="light"><Sides /></PictureMap> };
export const OnADarkMap: Story = { render: () => <PictureMap tone="dark"><Sides /></PictureMap> };

const Moving = () => {
  const [x, setX] = useState(0);
  return (
    <>
      <PictureMap>
        <MapLabel text="12 min" detail="By the river" icon={<DirectionsWalkIcon />} position={{ x: x * 3, y: 40 }} />
        <MapLabel text="Free label" placement="center" position={{ x: x * 3, y: 200 }} />
      </PictureMap>
      <Slider label="Move the point" value={x} onChange={setX} />
    </>
  );
};

export const StaysOnTheMap: Story = { render: () => <Moving /> };

export const LongText: Story = {
  args: { text: 'Kiln Street Community Pottery', detail: 'Next to the old mill, behind the bakery' },
};
