import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { LocationDot } from '@superuikit/components';
import { PictureMap } from '../../../packages/components/src/test-utils/PictureMap';

const meta = {
  title: 'Maps/LocationDot',
  component: LocationDot,
  argTypes: {
    kind: { control: 'select', options: ['dot', 'arrow'] },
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
