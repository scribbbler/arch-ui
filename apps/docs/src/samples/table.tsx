/* The live examples on the page of Table. */
import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import {
  Table,
  TableColumnFilter,
  TableEmptyRow,
  TableLoadingRows,
  Tbody,
  Td,
  Tfoot,
  Th,
  Thead,
  Tr,
  type TableLines,
} from '../../../../packages/components/src/Table';
import { useTableData, type TableDataColumn } from '../../../../packages/components/src/table-data';
import { Tag, type TagProps } from '../../../../packages/components/src/Tag';
import './table.css';

export function Plans(): React.ReactElement {
  return (
    <Table caption="Plans">
      <Thead>
        <Tr>
          <Th scope="col">Plan</Th>
          <Th scope="col">People</Th>
          <Th scope="col">Price</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Td>Basic</Td>
          <Td>5</Td>
          <Td>$18</Td>
        </Tr>
        <Tr>
          <Td>Team</Td>
          <Td>20</Td>
          <Td>$24</Td>
        </Tr>
        <Tr>
          <Td>Business</Td>
          <Td>100</Td>
          <Td>$32</Td>
        </Tr>
      </Tbody>
    </Table>
  );
}

/** A small one for each kind of lines. */
export function Prices({ lines }: { lines: TableLines }): React.ReactElement {
  return (
    <Table caption="Prices" size="small" lines={lines}>
      <Thead>
        <Tr>
          <Th scope="col">Plan</Th>
          <Th scope="col">Price</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Td>Basic</Td>
          <Td>$18</Td>
        </Tr>
        <Tr>
          <Td>Team</Td>
          <Td>$24</Td>
        </Tr>
      </Tbody>
    </Table>
  );
}

export function Week(): React.ReactElement {
  return (
    <Table caption="This week" lines="grid">
      <Thead>
        <Tr>
          <Th scope="col">Day</Th>
          <Th scope="col">Morning</Th>
          <Th scope="col">Evening</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Th scope="row" rowSpan={2}>
            Monday
          </Th>
          <Td>Interviews</Td>
          <Td>Workshop</Td>
        </Tr>
        <Tr>
          <Td colSpan={2}>Team day</Td>
        </Tr>
        <Tr>
          <Th scope="row">Tuesday</Th>
          <Td>Training</Td>
          <Td>Interviews</Td>
        </Tr>
      </Tbody>
    </Table>
  );
}

interface Member {
  id: number;
  name: string;
  team: string;
  tasks: number;
}

const members: Member[] = [
  { id: 1, name: 'Ada Reed', team: 'Design', tasks: 4 },
  { id: 2, name: 'Omar Haddad', team: 'Sales', tasks: 6 },
  { id: 3, name: 'Mei Tanaka', team: 'Support', tasks: 1 },
  { id: 4, name: 'Lucia Ferri', team: 'Design', tasks: 10 },
  { id: 5, name: 'Jonas Berg', team: 'Sales', tasks: 7 },
  { id: 6, name: 'Priya Nair', team: 'Design', tasks: 5 },
];

const memberColumns: TableDataColumn<Member>[] = [
  { key: 'name', type: 'text' },
  { key: 'team', type: 'category' },
  { key: 'tasks', type: 'number' },
];

export function SortedTasks(): React.ReactElement {
  const { sort, toggleSort, visible } = useTableData({
    rows: members,
    columns: memberColumns,
    defaultSort: { key: 'tasks', direction: 'desc' },
  });
  const showHeading = (key: string, title: string) => (
    <Th scope="col" sort={sort?.key === key ? sort.direction : 'none'} onSort={() => toggleSort(key)}>
      {title}
    </Th>
  );
  return (
    <Table caption="Tasks this month" maxHeight="240px" isHeaderPinned>
      <Thead>
        <Tr>
          {showHeading('name', 'Name')}
          {showHeading('team', 'Team')}
          {showHeading('tasks', 'Tasks')}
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

export function FilteredTasks(): React.ReactElement {
  const { filters, setFilter, visible, sort, toggleSort } = useTableData({
    rows: members,
    columns: memberColumns,
    defaultFilters: { team: { type: 'category', in: ['Design'] } },
  });
  const teams = filters.team?.type === 'category' ? filters.team.in : [];
  return (
    <Table caption="Tasks by team">
      <Thead>
        <Tr>
          <Th scope="col" sort={sort?.key === 'name' ? sort.direction : 'none'} onSort={() => toggleSort('name')}>
            Name
          </Th>
          <Th
            scope="col"
            action={
              <TableColumnFilter
                column="Team"
                options={['Design', 'Sales', 'Support']}
                value={teams}
                onChange={(chosen) => setFilter('team', { type: 'category', in: chosen })}
              />
            }
          >
            Team
          </Th>
          <Th scope="col">Tasks</Th>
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

const guestHeadings = (
  <Thead>
    <Tr>
      <Th scope="col">Name</Th>
      <Th scope="col">Event</Th>
    </Tr>
  </Thead>
);

export function LoadingGuests(): React.ReactElement {
  return (
    <Table caption="Guests" isLoading>
      {guestHeadings}
      <Tbody>
        <TableLoadingRows columns={2} />
      </Tbody>
    </Table>
  );
}

export function NoGuests(): React.ReactElement {
  return (
    <Table caption="Guests">
      {guestHeadings}
      <Tbody>
        <TableEmptyRow columns={2}>
          <EmptyState
            size="small"
            level={4}
            title="No guests yet"
            description="Share the event to invite people."
            action={<Button size="small">Share event</Button>}
          />
        </TableEmptyRow>
      </Tbody>
    </Table>
  );
}

const INVOICES: { client: string; invoice: string; due: string; amount: string; state: string; variant: TagProps['variant'] }[] = [
  { client: 'Harbor Books', invoice: '1042', due: 'March 12', amount: '1,340.00', state: 'Paid', variant: 'success' },
  { client: 'North Design', invoice: '1043', due: 'March 14', amount: '86.50', state: 'Overdue', variant: 'danger' },
  { client: 'Green Office', invoice: '1044', due: 'March 31', amount: '120.00', state: 'Sent', variant: 'neutral' },
];

/** The same invoices on two screens. On a phone, the names stay while the rest scrolls. */
export function Invoices({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  return (
    <Table caption={isNarrow ? 'March invoices' : 'Invoices in March'} isFirstColumnPinned={isNarrow}>
      <Thead>
        <Tr>
          <Th scope="col">Client</Th>
          <Th scope="col">Invoice</Th>
          <Th scope="col">Due</Th>
          <Th scope="col">Status</Th>
          <Th scope="col" className="docs-table-number">
            Amount ($)
          </Th>
        </Tr>
      </Thead>
      <Tbody>
        {INVOICES.map(({ client, invoice, due, amount, state, variant }) => (
          <Tr key={invoice}>
            <Th scope="row">{client}</Th>
            <Td>{invoice}</Td>
            <Td className="docs-table-one-line">{due}</Td>
            <Td>
              <Tag variant={variant}>{state}</Tag>
            </Td>
            <Td className="docs-table-number">{amount}</Td>
          </Tr>
        ))}
      </Tbody>
      <Tfoot>
        <Tr>
          <Th scope="row">Total</Th>
          <Td colSpan={3} />
          <Td className="docs-table-number">1,546.50</Td>
        </Tr>
      </Tfoot>
    </Table>
  );
}
