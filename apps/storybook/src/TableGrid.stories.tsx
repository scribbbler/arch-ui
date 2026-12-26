import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Input, TableGrid, TableGridRow, TableGridHeader, TableGridCell } from '@superuikit/components';

const meta = {
  title: 'Data and Tables/TableGrid',
  component: TableGrid,
  argTypes: {
    columns: { control: 'text' },
  },
} satisfies Meta<typeof TableGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    columns: '1fr 2fr 1fr',
  },
  render: (args) => (
    <TableGrid columns={args.columns} aria-label="Classes this week">
      <TableGridRow>
        <TableGridHeader>Class</TableGridHeader>
        <TableGridHeader>What you do</TableGridHeader>
        <TableGridHeader>Places</TableGridHeader>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell>Wheel throwing</TableGridCell>
        <TableGridCell>Make your first bowls on the wheel, with help from a teacher</TableGridCell>
        <TableGridCell>3 left</TableGridCell>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell>Glazing</TableGridCell>
        <TableGridCell>Choose colors for the pots you made last time</TableGridCell>
        <TableGridCell>Full</TableGridCell>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell>Hand building</TableGridCell>
        <TableGridCell>Build a vase from slabs and coils</TableGridCell>
        <TableGridCell>5 left</TableGridCell>
      </TableGridRow>
    </TableGrid>
  ),
};

export const CellsPeopleEdit: Story = {
  args: { columns: '2fr 1fr 1fr', 'aria-label': 'Clay order', hasCellNavigation: true, lines: 'grid', size: 'md' },
  render: (args) => (
    <TableGrid {...args}>
      <TableGridRow>
        <TableGridHeader>Clay</TableGridHeader>
        <TableGridHeader>Bags</TableGridHeader>
        <TableGridHeader>Price</TableGridHeader>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell rowSpan={2}>Stoneware</TableGridCell>
        <TableGridCell>
          <Input size="xs" aria-label="Bags of stoneware" defaultValue="2" />
        </TableGridCell>
        <TableGridCell>$36</TableGridCell>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell colSpan={2}>Pick up on Friday</TableGridCell>
      </TableGridRow>
    </TableGrid>
  ),
};
