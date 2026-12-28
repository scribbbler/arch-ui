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
  args: { caption: 'Small table', size: 'small' },
};

export const MediumSize: Story = {
  args: { caption: 'Medium table', size: 'medium' },
};

export const UprightLines: Story = {
  args: { caption: 'Monthly sales data', lines: 'vertical' },
};

export const NoLines: Story = {
  args: { caption: 'Monthly sales data', lines: 'none', size: 'large' },
};

export const Loading: Story = {
  args: { caption: 'Projects', isLoading: true },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          <Th scope="col">Project</Th>
          <Th scope="col">Tasks</Th>
        </Tr>
      </Thead>
      <Tbody>
        <TableLoadingRows columns={2} />
      </Tbody>
    </Table>
  ),
};

export const Empty: Story = {
  args: { caption: 'Projects' },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          <Th scope="col">Project</Th>
          <Th scope="col">Tasks</Th>
        </Tr>
      </Thead>
      <Tbody>
        <TableEmptyRow columns={2}>
          <EmptyState size="small" level={3} title="No projects yet" description="Start one to see it here." />
        </TableEmptyRow>
      </Tbody>
    </Table>
  ),
};

const projects = [
  { id: 1, name: 'Billing update', team: 'Design', tasks: 4 },
  { id: 2, name: 'Help center', team: 'Sales', tasks: 6 },
  { id: 3, name: 'Rebrand', team: 'Web', tasks: 2 },
  { id: 4, name: 'Pricing page', team: 'Design', tasks: 10 },
  { id: 5, name: 'Team page', team: 'Sales', tasks: 6 },
];
const projectColumns: TableDataColumn<(typeof projects)[number]>[] = [
  { key: 'name', type: 'text' },
  { key: 'team', type: 'text' },
  { key: 'tasks', type: 'number' },
];

function SortableTable(props: React.ComponentProps<typeof Table>) {
  const { sort, toggleSort, visible } = useTableData({
    rows: projects,
    columns: projectColumns,
    defaultSort: { key: 'tasks', direction: 'asc' },
  });
  const getSort = (key: string) => (sort?.key === key ? sort.direction : 'none');
  return (
    <Table {...props}>
      <Thead>
        <Tr>
          <Th scope="col" sort={getSort('name')} onSort={() => toggleSort('name')}>Project</Th>
          <Th scope="col" sort={getSort('team')} onSort={() => toggleSort('team')}>Team</Th>
          <Th scope="col" sort={getSort('tasks')} onSort={() => toggleSort('tasks')}>Tasks</Th>
        </Tr>
      </Thead>
      <Tbody>
        {visible.map(({ id, row }) => (
          <Tr key={id}>
            <Td>{row.name}</Td>
            <Td>{row.team}</Td>
            <Td>{row.tasks}</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
}

export const SortableWithPinnedHeader: Story = {
  args: { caption: 'Projects this month', maxHeight: '220px', isHeaderPinned: true },
  render: (args) => <SortableTable {...args} />,
};

export const CellsThatSpan: Story = {
  args: { caption: 'Meetings', lines: 'grid' },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          <Th scope="col">Day</Th>
          <Th scope="col">Morning</Th>
          <Th scope="col">Afternoon</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Th scope="row" rowSpan={2}>Monday</Th>
          <Td>Planning</Td>
          <Td>Review</Td>
        </Tr>
        <Tr>
          <Td colSpan={2}>Team day</Td>
        </Tr>
      </Tbody>
    </Table>
  ),
};

const filterableProjects = [
  { name: 'Billing update', status: 'Active', team: 'Support' },
  { name: 'Help center', status: 'Paused', team: 'Product' },
  { name: 'Rebrand', status: 'Overdue', team: 'Research' },
  { name: 'Team page', status: 'Paused', team: 'Support' },
];
const teams = ['Accounts', 'Billing', 'Design', 'Finance', 'Legal', 'Marketing', 'Product', 'Research', 'Support', 'Training'];

export const FilterInAColumn: Story = {
  args: { caption: 'Projects' },
  render: function Filtered(args) {
    const [statuses, setStatuses] = useState<string[]>(['Paused']);
    const [chosenTeams, setTeams] = useState<string[]>([]);
    const passes = (chosen: string[], value: string) => !chosen.length || chosen.includes(value);
    const rows = filterableProjects.filter((row) => passes(statuses, row.status) && passes(chosenTeams, row.team));
    return (
      <Table {...args}>
        <Thead>
          <Tr>
            <Th scope="col">Project</Th>
            <Th scope="col" action={<TableColumnFilter column="Status" options={['Active', 'Overdue', 'Paused']} value={statuses} onChange={setStatuses} />}>Status</Th>
            <Th scope="col" action={<TableColumnFilter column="Team" options={teams} value={chosenTeams} onChange={setTeams} />}>Team</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row) => <Tr key={row.name}><Td>{row.name}</Td><Td>{row.status}</Td><Td>{row.team}</Td></Tr>)}
          {!rows.length && <TableEmptyRow columns={3}>No projects match these filters.</TableEmptyRow>}
        </Tbody>
      </Table>
    );
  },
};

export const PinnedFirstColumn: Story = {
  args: { caption: 'Report log', isFirstColumnPinned: true },
  render: (args) => (
    <Table {...args}>
      <Thead>
        <Tr>
          {['Report', 'Started on', 'Last saved at', 'Open for', 'Finished on', 'Pages', 'Opened by'].map((name) => (
            <Th key={name} scope="col">{name}</Th>
          ))}
        </Tr>
      </Thead>
      <Tbody>
        {['Orders', 'Payments', 'Visits'].map((report, index) => (
          <Tr key={report} isMarked={index === 1}>
            <Td>{report}</Td>
            <Td>March 2</Td>
            <Td>17:40</Td>
            <Td>20 min</Td>
            <Td>March 3</Td>
            <Td>4</Td>
            <Td>Ada Reed</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  ),
};
