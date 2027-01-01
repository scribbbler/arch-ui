import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MapLabel, Slider, type MapLabelPlacement } from '@superuikit/components';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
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
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    spot: { control: 'select', options: [undefined, 'circle', 'square'] },
    icon: { control: false },
    endEnhancer: { control: 'text' },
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

const Spots = () => (
  <>
    {spots.map(({ placement, position }, i) => (
      <MapLabel key={placement} text={placement} size="small" spot={i % 2 ? 'square' : 'circle'} placement={placement} position={position} />
    ))}
  </>
);

export const WithItsSpot: Story = { render: () => <PictureMap tone="light"><Spots /></PictureMap> };
export const WithItsSpotOnADarkMap: Story = { render: () => <PictureMap tone="dark"><Spots /></PictureMap> };

export const SizesAndColors: Story = {
  render: () => (
    <PictureMap>
      {(['small', 'medium', 'large'] as const).map((size, i) => (
        <React.Fragment key={size}>
          <MapLabel text="12 min" detail="By the river" size={size} icon={<DirectionsWalkIcon />} endEnhancer={<ChevronRightIcon />} position={{ x: 110, y: [64, 156, 266][i] }} />
          <MapLabel text="Closed" size={size} isSelected={i === 1} colors={{ background: '#7A1F1F', text: '#FFFFFF' }} position={{ x: 290, y: [64, 156, 266][i] }} />
        </React.Fragment>
      ))}
    </PictureMap>
  ),
};

const Moving = () => {
  const [x, setX] = useState(0);
  return (
    <>
      <PictureMap>
        <MapLabel text="12 min" detail="By the river" icon={<DirectionsWalkIcon />} position={{ x: x * 3, y: 40 }} />
        <MapLabel text="Free label" placement="center" position={{ x: x * 3, y: 200 }} />
      </PictureMap>
      <Slider aria-label="Move the point" value={x} onChange={setX} />
    </>
  );
};

export const StaysOnTheMap: Story = { render: () => <Moving /> };

export const LongText: Story = {
  args: { text: 'Mill Street Community Library', detail: 'Next to the station, behind the bakery' },
};
