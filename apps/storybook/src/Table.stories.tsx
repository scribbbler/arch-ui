import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  EmptyState,
  Table,
  TableColumnFilter,
  TableEmptyRow,
  TableLoadingRows,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  useTableData,
  type TableDataColumn,
} from '@superuikit/components';

function SampleRows() {
  return (
    <>
      <Tr>
        <Td>January</Td>
        <Td>$12,000</Td>
        <Td>120</Td>
      </Tr>
      <Tr>
        <Td>February</Td>
        <Td>$15,400</Td>
        <Td>154</Td>
      </Tr>
      <Tr>
        <Td>March</Td>
        <Td>$9,800</Td>
        <Td>98</Td>
      </Tr>
    </>
  );
}

function SampleTable(props: React.ComponentProps<typeof Table>) {
  return (
    <Table {...props}>
      <Thead>
        <Tr>
          <Th scope="col">Month</Th>
          <Th scope="col">Revenue</Th>
          <Th scope="col">Orders</Th>
        </Tr>
      </Thead>
      <Tbody>
        <SampleRows />
      </Tbody>
    </Table>
  );
}

const meta = {
  title: 'Content Display/Table',
  component: Table,
  render: (args) => <SampleTable {...args} />,
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { caption: 'Monthly sales data' },
};

export const Striped: Story = {
  args: { caption: 'Monthly sales data', striped: true },
};

export const Bordered: Story = {
  args: { caption: 'Monthly sales data', bordered: true },
};

export const StripedAndBordered: Story = {
  args: { caption: 'Monthly sales data', striped: true, bordered: true },
};

export const SmallSize: Story = {
  args: { caption: 'Compact table', size: 'sm' },
};

export const MediumSize: Story = {
  args: { caption: 'Default size table', size: 'md' },
};

export const UprightLines: Story = {
  args: { caption: 'Monthly sales data', lines: 'vertical' },
};

export const NoLines: Story = {
  args: { caption: 'Monthly sales data', lines: 'none', size: 'lg' },
};

export const Loading: Story = {
  args: { caption: 'Firings', isLoading: true },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          <Th scope="col">Firing</Th>
          <Th scope="col">Cone</Th>
        </Tr>
      </Thead>
      <Tbody>
        <TableLoadingRows columns={2} />
      </Tbody>
    </Table>
  ),
};

export const Empty: Story = {
  args: { caption: 'Firings' },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          <Th scope="col">Firing</Th>
          <Th scope="col">Cone</Th>
        </Tr>
      </Thead>
      <Tbody>
        <TableEmptyRow columns={2}>
          <EmptyState size="small" level={3} title="No firings yet" description="Plan one to see it here." />
        </TableEmptyRow>
      </Tbody>
    </Table>
  ),
};

const firings = [
  { id: 1, name: 'Bisque', kiln: 'Large kiln', cone: 4 },
  { id: 2, name: 'Glaze', kiln: 'Small kiln', cone: 6 },
  { id: 3, name: 'Raku', kiln: 'Yard kiln', cone: -6 },
  { id: 4, name: 'Porcelain', kiln: 'Large kiln', cone: 10 },
  { id: 5, name: 'Test tiles', kiln: 'Small kiln', cone: 6 },
];
const firingColumns: TableDataColumn<(typeof firings)[number]>[] = [
  { key: 'name', type: 'text' },
  { key: 'kiln', type: 'text' },
  { key: 'cone', type: 'number' },
];

function SortableTable(props: React.ComponentProps<typeof Table>) {
  const { sort, toggleSort, visible } = useTableData({
    rows: firings,
    columns: firingColumns,
    defaultSort: { key: 'cone', direction: 'asc' },
  });
  const getSort = (key: string) => (sort?.key === key ? sort.direction : 'none');
  return (
    <Table {...props}>
      <Thead>
        <Tr>
          <Th scope="col" sort={getSort('name')} onSort={() => toggleSort('name')}>Firing</Th>
          <Th scope="col" sort={getSort('kiln')} onSort={() => toggleSort('kiln')}>Kiln</Th>
          <Th scope="col" sort={getSort('cone')} onSort={() => toggleSort('cone')}>Cone</Th>
        </Tr>
      </Thead>
      <Tbody>
        {visible.map(({ id, row }) => (
          <Tr key={id}>
            <Td>{row.name}</Td>
            <Td>{row.kiln}</Td>
            <Td>{row.cone}</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
}

export const SortableWithPinnedHeader: Story = {
  args: { caption: 'Firings this month', maxHeight: '220px', isHeaderPinned: true },
  render: (args) => <SortableTable {...args} />,
};

export const CellsThatSpan: Story = {
  args: { caption: 'Classes', lines: 'grid' },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          <Th scope="col">Day</Th>
          <Th scope="col">Morning</Th>
          <Th scope="col">Evening</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Th scope="row" rowSpan={2}>Monday</Th>
          <Td>Wheel</Td>
          <Td>Glaze</Td>
        </Tr>
        <Tr>
          <Td colSpan={2}>Open studio</Td>
        </Tr>
      </Tbody>
    </Table>
  ),
};

const filterableFirings = [
  { name: 'Bisque', kiln: 'Large', clay: 'Stoneware' },
  { name: 'Glaze', kiln: 'Small', clay: 'Porcelain' },
  { name: 'Raku', kiln: 'Yard', clay: 'Raku' },
  { name: 'Test tiles', kiln: 'Small', clay: 'Stoneware' },
];
const clays = ['Ball clay', 'Bone china', 'Earthenware', 'Fire clay', 'Kaolin', 'Paper clay', 'Porcelain', 'Raku', 'Stoneware', 'Terracotta'];

export const FilterInAColumn: Story = {
  args: { caption: 'Firings' },
  render: function Filtered(args) {
    const [kilns, setKilns] = useState<string[]>(['Small']);
    const [chosenClays, setClays] = useState<string[]>([]);
    const passes = (chosen: string[], value: string) => !chosen.length || chosen.includes(value);
    const rows = filterableFirings.filter((row) => passes(kilns, row.kiln) && passes(chosenClays, row.clay));
    return (
      <Table {...args}>
        <Thead>
          <Tr>
            <Th scope="col">Firing</Th>
            <Th scope="col" action={<TableColumnFilter column="Kiln" options={['Large', 'Small', 'Yard']} value={kilns} onChange={setKilns} />}>Kiln</Th>
            <Th scope="col" action={<TableColumnFilter column="Clay" options={clays} value={chosenClays} onChange={setClays} />}>Clay</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row) => <Tr key={row.name}><Td>{row.name}</Td><Td>{row.kiln}</Td><Td>{row.clay}</Td></Tr>)}
          {!rows.length && <TableEmptyRow columns={3}>No firings match these filters.</TableEmptyRow>}
        </Tbody>
      </Table>
    );
  },
};

export const PinnedFirstColumn: Story = {
  args: { caption: 'Kiln log', isFirstColumnPinned: true },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          {['Kiln', 'Started on', 'Top heat reached', 'Held for', 'Cooled down by', 'Shelves used', 'Opened by'].map((name) => (
            <Th key={name} scope="col">{name}</Th>
          ))}
        </Tr>
      </Thead>
      <Tbody>
        {['Large', 'Small', 'Yard'].map((kiln, index) => (
          <Tr key={kiln} isMarked={index === 1}>
            <Td>{kiln}</Td>
            <Td>March 2</Td>
            <Td>17:40</Td>
            <Td>20 min</Td>
            <Td>March 3</Td>
            <Td>4</Td>
            <Td>Noor</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  ),
};
