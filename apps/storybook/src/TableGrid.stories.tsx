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
    <TableGrid columns={args.columns} aria-label="Events this week">
      <TableGridRow>
        <TableGridHeader>Event</TableGridHeader>
        <TableGridHeader>What you do</TableGridHeader>
        <TableGridHeader>Places</TableGridHeader>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell>Product demo</TableGridCell>
        <TableGridCell>See the new reports, with time for questions</TableGridCell>
        <TableGridCell>3 left</TableGridCell>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell>Design review</TableGridCell>
        <TableGridCell>Choose colors for the pages you made last time</TableGridCell>
        <TableGridCell>Full</TableGridCell>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell>Planning</TableGridCell>
        <TableGridCell>Pick the tasks for next month</TableGridCell>
        <TableGridCell>5 left</TableGridCell>
      </TableGridRow>
    </TableGrid>
  ),
};

export const CellsPeopleEdit: Story = {
  args: { columns: '2fr 1fr 1fr', 'aria-label': 'Supply order', hasCellNavigation: true, lines: 'grid', size: 'medium' },
  render: (args) => (
    <TableGrid {...args}>
      <TableGridRow>
        <TableGridHeader>Item</TableGridHeader>
        <TableGridHeader>Boxes</TableGridHeader>
        <TableGridHeader>Price</TableGridHeader>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell rowSpan={2}>Printer paper</TableGridCell>
        <TableGridCell>
          <Input size="xsmall" aria-label="Boxes of printer paper" defaultValue="2" />
        </TableGridCell>
        <TableGridCell>$36</TableGridCell>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell colSpan={2}>Pick up on Friday</TableGridCell>
      </TableGridRow>
    </TableGrid>
  ),
};
