import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { LocationDot } from '@superuikit/components';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const meta = {
  title: 'Maps/LocationDot',
  component: LocationDot,
  argTypes: {
    kind: { control: 'select', options: ['dot', 'arrow'] },
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    heading: { control: { type: 'range', min: 0, max: 360 } },
    position: { control: false },
  },
} satisfies Meta<typeof LocationDot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const Dots = () => (
  <>
    <LocationDot position={{ x: 60, y: 60 }} />
    <LocationDot position={{ x: 160, y: 60 }} heading={45} />
    <LocationDot position={{ x: 260, y: 60 }} accuracyRadius={40} />
    <LocationDot position={{ x: 60, y: 180 }} accuracyRadius={48} heading={270} />
    <LocationDot position={{ x: 160, y: 180 }} kind="arrow" heading={120} />
    <LocationDot position={{ x: 260, y: 180 }} isLost />
    <LocationDot position={{ x: 160, y: 260 }} kind="arrow" isLost />
  </>
);

export const OnALightMap: Story = { render: () => <PictureMap tone="light"><Dots /></PictureMap> };
export const OnADarkMap: Story = { render: () => <PictureMap tone="dark"><Dots /></PictureMap> };

const Sizes = () => (
  <>
    {(['small', 'medium', 'large'] as const).map((size, i) => (
      <React.Fragment key={size}>
        <LocationDot kind="arrow" size={size} heading={45} position={{ x: 60 + i * 100, y: 80 }} />
        <LocationDot size={size} heading={45} position={{ x: 60 + i * 100, y: 190 }} />
      </React.Fragment>
    ))}
  </>
);

export const SizesOnALightMap: Story = { render: () => <PictureMap tone="light"><Sizes /></PictureMap> };
export const SizesOnADarkMap: Story = { render: () => <PictureMap tone="dark"><Sizes /></PictureMap> };
