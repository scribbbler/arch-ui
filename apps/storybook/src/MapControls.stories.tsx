import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MapControls, type MapControlsCorner, type MapLocateStatus } from '@superuikit/components';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const noop = () => {};

const meta = {
  title: 'Maps/MapControls',
  component: MapControls,
  args: { onZoomIn: noop, onZoomOut: noop, onLocate: noop, onLayersClick: noop },
  argTypes: {
    locateStatus: { control: 'select', options: ['ready', 'busy', 'found', 'denied'] },
    corner: { control: 'select', options: ['top-start', 'top-end', 'bottom-start', 'bottom-end'] },
  },
} satisfies Meta<typeof MapControls>;

export default meta;
type Story = StoryObj<typeof meta>;

const Map = ({ corner = 'bottom-end', answer = 'found', tone }: { corner?: MapControlsCorner; answer?: MapLocateStatus; tone?: 'light' | 'dark' }) => {
  const [zoom, setZoom] = useState(1);
  const [status, setStatus] = useState<MapLocateStatus>('ready');
  const [isOpen, setIsOpen] = useState(false);
  const locate = () => {
    setStatus('busy');
    setTimeout(() => setStatus(answer), 800);
  };
  return (
    <PictureMap tone={tone} zoom={zoom}>
      <MapControls
        corner={corner}
        onZoomIn={() => setZoom((z) => Math.min(2, z + 0.5))}
        onZoomOut={() => setZoom((z) => Math.max(1, z - 0.5))}
        canZoomIn={zoom < 2}
        canZoomOut={zoom > 1}
        onLocate={locate}
        locateStatus={status}
        onLayersClick={() => setIsOpen((open) => !open)}
        isLayersOpen={isOpen}
      />
    </PictureMap>
  );
};

export const Default: Story = { render: () => <Map /> };
export const LocationRefused: Story = { render: () => <Map answer="denied" /> };
export const TopStart: Story = { render: () => <Map corner="top-start" answer="denied" tone="dark" /> };
export const Busy: Story = { args: { locateStatus: 'busy', canZoomOut: false } };
export const ZoomOnly: Story = { args: { onLocate: undefined, onLayersClick: undefined } };
