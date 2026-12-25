import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tile, TileGroup } from '@superuikit/components';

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
    children: 'Tile',
  },
};

export const Selected: Story = {
  args: {
    selected: true,
    children: 'Selected Tile',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: 'Disabled Tile',
  },
};

export const WithContent: Story = {
  args: {
    children: (
      <div style={{ padding: '16px' }}>
        <strong>Tile Title</strong>
        <p>This tile contains descriptive text to demonstrate content rendering inside a Tile.</p>
      </div>
    ),
  },
};

/* ─── Groups ─────────────────────────────────────────────────────────────────── */

const classes = (
  <>
    <Tile value="wheel" label="Wheel throwing" description="Mondays, 6 pm" />
    <Tile value="hand" label="Hand building" description="Fridays, 4 pm" />
    <Tile value="glaze" label="Glazing" description="Full until May" disabled />
  </>
);

export const PickOne: Story = {
  render: () => <TileGroup legend="Class" defaultValue="wheel">{classes}</TileGroup>,
};

export const PickSeveral: Story = {
  render: () => <TileGroup legend="Classes" multiple defaultValue={['wheel']}>{classes}</TileGroup>,
};

export const GroupError: Story = {
  render: () => <TileGroup legend="Class" required errorMessage="Pick a class to go on.">{classes}</TileGroup>,
};

export const Action: Story = { args: { label: 'Book a class', onClick: () => {} } };

export const Loading: Story = { args: { label: 'Saving', loading: true, onClick: () => {} } };
