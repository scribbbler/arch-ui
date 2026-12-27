import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MapMarker, type MapMarkerProps } from '@superuikit/components';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { ParkIcon } from '@superuikit/icons/ParkIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { TrainIcon } from '@superuikit/icons/TrainIcon';
import { WorkIcon } from '@superuikit/icons/WorkIcon';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const meta = {
  title: 'Maps/MapMarker',
  component: MapMarker,
  argTypes: {
    label: { control: 'text' },
    size: {
      control: 'select',
      options: ['xxsmall', 'xsmall', 'small', 'medium', 'large'],
    },
    variant: {
      control: 'select',
      options: ['default', 'active', 'muted'],
    },
    stem: { control: 'select', options: ['pointer', 'short', 'medium', 'long', 'none'] },
    captionPlacement: { control: 'select', options: ['top', 'bottom', 'start', 'end'] },
    shape: { control: 'select', options: ['circle', 'square'] },
    icon: { control: false },
    endEnhancer: { control: 'text' },
  },
} satisfies Meta<typeof MapMarker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Office',
    icon: <WorkIcon filled />,
  },
};

export const Active: Story = {
  args: {
    label: 'Selected',
    variant: 'active',
  },
};

export const Muted: Story = {
  args: {
    label: 'Closed',
    variant: 'muted',
  },
};

export const Small: Story = {
  args: {
    label: 'Café',
    size: 'small',
  },
};

export const Large: Story = {
  args: {
    label: 'Station',
    icon: <TrainIcon filled />,
    size: 'large',
  },
};

const cafe = <LocalCafeIcon filled />;
const train = <TrainIcon filled />;
const park = <ParkIcon filled />;
const work = <WorkIcon filled />;

const Pins = (props: Partial<MapMarkerProps>) => (
  <>
    <MapMarker {...props} icon={work} label="Office" position={{ x: 76, y: 78 }} />
    <MapMarker {...props} icon={cafe} aria-label="Café" position={{ x: 180, y: 84 }} />
    <MapMarker {...props} variant="muted" label="Closed" position={{ x: 300, y: 78 }} />
    <MapMarker {...props} icon={park} aria-label="Park" stem="long" position={{ x: 50, y: 195 }} />
    <MapMarker {...props} label="Desks" badge={3} badgeLabel="3 places left" position={{ x: 150, y: 178 }} />
    <MapMarker {...props} icon={train} label="Station" isSelected position={{ x: 285, y: 178 }} />
    <MapMarker {...props} icon={cafe} caption="Mill Street" position={{ x: 100, y: 268 }} />
    <MapMarker {...props} icon={train} aria-label="Meeting point" isDragging position={{ x: 225, y: 284 }} />
  </>
);

export const OnALightMap: Story = { render: () => <PictureMap tone="light"><Pins hasOutline /></PictureMap> };

export const OnADarkMap: Story = { render: () => <PictureMap tone="dark"><Pins hasOutline /></PictureMap> };

const sizes = ['small', 'medium', 'large'] as const;

const Sizes = () => (
  <>
    {sizes.map((size, i) => (
      <React.Fragment key={size}>
        <MapMarker hasOutline size={size} label="Office" position={{ x: 50, y: [48, 122, 208][i] }} />
        <MapMarker hasOutline size={size} icon={cafe} aria-label="Café" position={{ x: 135, y: [48, 122, 208][i] }} />
        <MapMarker hasOutline size={size} icon={train} label="Station" badge={3} badgeLabel="3 trains" position={{ x: 240, y: [48, 122, 208][i] }} />
        <MapMarker size={size} label="Park" isSelected position={{ x: 375, y: [48, 122, 208][i] }} />
        <MapMarker size={size} icon={park} aria-label="Park" isSelected position={{ x: 475, y: [48, 122, 208][i] }} />
      </React.Fragment>
    ))}
    <MapMarker hasOutline icon={cafe} aria-label="Café" stem="long" isSelected position={{ x: 50, y: 300 }} />
    <MapMarker icon={cafe} aria-label="Café" stem="none" isSelected position={{ x: 135, y: 270 }} />
    <MapMarker variant="muted" label="Closed" isSelected position={{ x: 240, y: 290 }} />
    <MapMarker hasOutline label="1" position={{ x: 375, y: 290 }} />
    <MapMarker label="Plain" position={{ x: 475, y: 290 }} />
  </>
);

export const SizesOnALightMap: Story = { render: () => <PictureMap tone="light"><Sizes /></PictureMap> };
export const SizesOnADarkMap: Story = { render: () => <PictureMap tone="dark"><Sizes /></PictureMap> };

const Choosing = () => {
  const [chosen, setChosen] = useState('Office');
  return (
    <PictureMap>
      {[['Office', 80, 80], ['Food hall', 230, 140], ['Café', 110, 230]].map(([name, x, y]) => (
        <MapMarker
          key={name}
          hasOutline
          label={String(name)}
          isSelected={chosen === name}
          onClick={() => setChosen(String(name))}
          position={{ x: Number(x), y: Number(y) }}
        />
      ))}
    </PictureMap>
  );
};

export const Pressed: Story = { name: 'People choose one', render: () => <Choosing /> };

const Moving = () => {
  const [position, setPosition] = useState({ x: 160, y: 150 });
  const [saved, setSaved] = useState(position);
  const text = `${saved.x < 236 ? 'West' : 'East'} side, ${saved.y < 166 ? 'north' : 'south'} of the river`;
  return (
    <>
      <PictureMap>
        <MapMarker
          hasOutline
          icon={cafe}
          aria-label="Meeting point"
          isDraggable
          position={position}
          onPositionChange={setPosition}
          onMoveEnd={setSaved}
          positionText={text}
        />
      </PictureMap>
      <p>Meeting point: {text}</p>
    </>
  );
};

export const Moved: Story = { name: 'People move it', render: () => <Moving /> };

const Dots = () => (
  <>
    {(['xxsmall', 'xsmall'] as const).map((size, i) =>
      (['circle', 'square'] as const).map((shape, j) => (
        <React.Fragment key={shape}>
          <MapMarker hasOutline size={size} shape={shape} position={{ x: 30 + i * 80 + j * 40, y: 40 }} />
          <MapMarker hasOutline variant="muted" size={size} shape={shape} position={{ x: 30 + i * 80 + j * 40, y: 80 }} />
          <MapMarker isSelected size={size} shape={shape} position={{ x: 30 + i * 80 + j * 40, y: 120 }} />
        </React.Fragment>
      ))
    )}
    <MapMarker hasOutline size="xsmall" caption="Food hall" captionPlacement="end" position={{ x: 200, y: 40 }} />
  </>
);

export const DotsOnALightMap: Story = { render: () => <PictureMap tone="light"><Dots /></PictureMap> };
export const DotsOnADarkMap: Story = { render: () => <PictureMap tone="dark"><Dots /></PictureMap> };

export const OwnLook: Story = {
  render: () => (
    <PictureMap>
      <MapMarker hasOutline label="4.8" aria-label="Café, 4.8 stars" endEnhancer={<StarIcon filled />} position={{ x: 60, y: 90 }} />
      <MapMarker hasOutline label="Open day" colors={{ background: '#7A1F1F', text: '#FFFFFF' }} position={{ x: 170, y: 90 }} />
      <MapMarker hasOutline icon={cafe} aria-label="Café" stem="medium" colors={{ background: '#FFE9B0', text: '#3D2C00' }} position={{ x: 270, y: 90 }} />
    </PictureMap>
  ),
};
