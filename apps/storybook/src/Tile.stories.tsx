import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Stack, Tag, Tile, TileGroup } from '@superuikit/components';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { photo } from './photo';

const meta = {
  title: 'Content Display/Tile',
  component: Tile,
  argTypes: {
    selected: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Tile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Gift wrap',
  },
};

export const Selected: Story = {
  args: {
    selected: true,
    children: 'Gift wrap',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: 'Gift wrap, sold out',
  },
};

export const WithContent: Story = {
  args: {
    children: (
      <Stack gap="spacing-component-xsmall">
        <strong>Gift wrap</strong>
        <span>We wrap everything in brown paper and add a card with your words.</span>
      </Stack>
    ),
  },
};

/* ─── Groups ─────────────────────────────────────────────────────────────────── */

const options = (
  <>
    <Tile value="standard" label="Standard" description="3 to 5 days" />
    <Tile value="express" label="Express" description="Tomorrow" />
    <Tile value="same-day" label="Same day" description="Not in your area" disabled />
  </>
);

export const PickOne: Story = {
  render: () => <TileGroup legend="Delivery" defaultValue="standard">{options}</TileGroup>,
};

export const PickSeveral: Story = {
  render: () => <TileGroup legend="Delivery options" multiple defaultValue={['standard']}>{options}</TileGroup>,
};

export const GroupError: Story = {
  render: () => <TileGroup legend="Delivery" required errorMessage="Pick a delivery option to go on.">{options}</TileGroup>,
};

export const Action: Story = { args: { label: 'Add a photo', onClick: () => {} } };

export const Loading: Story = { args: { label: 'Saving', loading: true, onClick: () => {} } };

export const Alignment: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-medium)' }}>
      {(['start', 'center', 'end'] as const).map((align) => (
        <Tile key={align} align={align} label="Share" description="Send a link" media={<ArrowForwardIcon />} mediaPlacement="top" onClick={() => {}} />
      ))}
    </div>
  ),
};

export const EndContent: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-medium)' }}>
      <Tile label="See the report" href="#tile" endContent={<ArrowForwardIcon />} />
      <Tile label="Share" description="Send a link" onClick={() => {}} endContent={<Tag size="xsmall">New</Tag>} />
    </div>
  ),
};

export const Picture: Story = {
  render: () => (
    <TileGroup legend="Cover photo" defaultValue="lake">
      <Tile value="lake" label="Lake" description="Added in May" media={<img src={photo} alt="" />} mediaPlacement="cover" />
      <Tile value="hills" label="Hills" description="Added in June" media={<img src={photo} alt="" />} mediaPlacement="cover" />
      <Tile value="sky" label="Sky" description="Still uploading" media={<img src={photo} alt="" />} mediaPlacement="cover" disabled />
    </TileGroup>
  ),
};

export const KeepsItsState: Story = { args: { defaultSelected: true, children: 'Remind me' } };
