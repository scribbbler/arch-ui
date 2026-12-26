import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MapMarker, type MapMarkerProps } from '@superuikit/components';
import { LocalFireDepartmentIcon } from '@superuikit/icons/LocalFireDepartmentIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const meta = {
  title: 'Maps/MapMarker',
  component: MapMarker,
  argTypes: {
    label: { control: 'text' },
    size: {
      control: 'select',
      options: ['xxs', 'xs', 'sm', 'md', 'lg'],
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
    label: 'HQ',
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
    label: 'S',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    label: 'Main Office',
    size: 'lg',
  },
};

const fire = <LocalFireDepartmentIcon />;

const Pins = (props: Partial<MapMarkerProps>) => (
  <>
    <MapMarker {...props} label="Studio" position={{ x: 50, y: 70 }} />
    <MapMarker {...props} icon={fire} aria-label="Kiln" position={{ x: 130, y: 70 }} />
    <MapMarker {...props} icon={fire} label="Kiln" position={{ x: 205, y: 70 }} />
    <MapMarker {...props} variant="muted" label="Closed" position={{ x: 295, y: 70 }} />
    <MapMarker {...props} icon={fire} aria-label="Kiln" stem="short" position={{ x: 40, y: 155 }} />
    <MapMarker {...props} icon={fire} aria-label="Kiln" stem="long" position={{ x: 100, y: 155 }} />
    <MapMarker {...props} icon={fire} aria-label="Kiln" stem="none" position={{ x: 160, y: 130 }} />
    <MapMarker {...props} label="Wheel" badge={3} badgeLabel="3 places left" position={{ x: 225, y: 150 }} />
    <MapMarker {...props} label="Slab" isSelected position={{ x: 305, y: 150 }} />
    <MapMarker {...props} icon={fire} caption="Kiln Street" position={{ x: 60, y: 225 }} />
    <MapMarker {...props} icon={fire} caption="Clay yard and glaze store" captionPlacement="end" position={{ x: 150, y: 235 }} />
    <MapMarker {...props} icon={fire} aria-label="Kiln" isDragging position={{ x: 310, y: 230 }} />
  </>
);

export const OnALightMap: Story = { render: () => <PictureMap tone="light"><Pins hasOutline /></PictureMap> };

export const OnADarkMap: Story = { render: () => <PictureMap tone="dark"><Pins hasOutline /></PictureMap> };

const sizes = ['sm', 'md', 'lg'] as const;

const Sizes = () => (
  <>
    {sizes.map((size, i) => (
      <React.Fragment key={size}>
        <MapMarker hasOutline size={size} label="Studio" position={{ x: 40, y: 60 + i * 65 }} />
        <MapMarker hasOutline size={size} icon={fire} aria-label="Kiln" position={{ x: 100, y: 60 + i * 65 }} />
        <MapMarker hasOutline size={size} label="Wheel" badge={3} badgeLabel="3 places left" position={{ x: 160, y: 60 + i * 65 }} />
        <MapMarker size={size} label="Slab" isSelected position={{ x: 235, y: 60 + i * 65 }} />
        <MapMarker size={size} icon={fire} aria-label="Kiln" badge={12} badgeLabel="12 places left" isSelected position={{ x: 300, y: 60 + i * 65 }} />
      </React.Fragment>
    ))}
    <MapMarker hasOutline icon={fire} aria-label="Kiln" stem="long" isSelected position={{ x: 40, y: 270 }} />
    <MapMarker icon={fire} aria-label="Kiln" stem="none" isSelected position={{ x: 100, y: 250 }} />
    <MapMarker variant="muted" label="Closed" isSelected position={{ x: 180, y: 270 }} />
    <MapMarker hasOutline label="1" position={{ x: 240, y: 270 }} />
    <MapMarker label="Plain" position={{ x: 300, y: 270 }} />
  </>
);

export const SizesOnALightMap: Story = { render: () => <PictureMap tone="light"><Sizes /></PictureMap> };
export const SizesOnADarkMap: Story = { render: () => <PictureMap tone="dark"><Sizes /></PictureMap> };

const Choosing = () => {
  const [chosen, setChosen] = useState('Studio');
  return (
    <PictureMap>
      {[['Studio', 80, 80], ['Clay yard', 210, 130], ['Kiln', 120, 220]].map(([name, x, y]) => (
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
          icon={fire}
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
    {(['xxs', 'xs'] as const).map((size, i) =>
      (['circle', 'square'] as const).map((shape, j) => (
        <React.Fragment key={shape}>
          <MapMarker hasOutline size={size} shape={shape} position={{ x: 30 + i * 80 + j * 40, y: 40 }} />
          <MapMarker hasOutline variant="muted" size={size} shape={shape} position={{ x: 30 + i * 80 + j * 40, y: 80 }} />
          <MapMarker isSelected size={size} shape={shape} position={{ x: 30 + i * 80 + j * 40, y: 120 }} />
        </React.Fragment>
      ))
    )}
    <MapMarker hasOutline size="xs" caption="Clay yard" captionPlacement="end" position={{ x: 200, y: 40 }} />
  </>
);

export const DotsOnALightMap: Story = { render: () => <PictureMap tone="light"><Dots /></PictureMap> };
export const DotsOnADarkMap: Story = { render: () => <PictureMap tone="dark"><Dots /></PictureMap> };

export const OwnLook: Story = {
  render: () => (
    <PictureMap>
      <MapMarker hasOutline label="4.8" aria-label="Studio, 4.8 stars" endEnhancer={<StarIcon />} position={{ x: 60, y: 90 }} />
      <MapMarker hasOutline label="Open day" colors={{ background: '#7A1F1F', text: '#FFFFFF' }} position={{ x: 170, y: 90 }} />
      <MapMarker hasOutline icon={fire} aria-label="Kiln" stem="medium" colors={{ background: '#FFE9B0', text: '#3D2C00' }} position={{ x: 270, y: 90 }} />
    </PictureMap>
  ),
};
