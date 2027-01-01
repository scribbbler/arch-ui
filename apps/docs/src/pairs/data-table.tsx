import React from 'react';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { Button } from '../../../../packages/components/src/Button';
import { DataTable, type DataTableColumn } from '../../../../packages/components/src/DataTable';
import { MenuButton } from '../../../../packages/components/src/MenuButton';
import type { Pair, PairGroups } from '../components/Pairs';

interface Order {
  id: number;
  customer: string;
  total: number;
  day: string;
}

const ORDERS: Order[] = [
  { id: 1042, customer: 'Harbor Books', total: 134, day: '2026-03-12' },
  { id: 1043, customer: 'North Design', total: 86, day: '2026-03-14' },
  { id: 1044, customer: 'Green Office', total: 120, day: '2026-03-14' },
];
const orderColumns: DataTableColumn<Order>[] = [
  { key: 'id', title: 'Order', isRowHeader: true },
  { key: 'customer', title: 'Customer' },
  { key: 'total', title: 'Total ($)', type: 'number' },
];
const extraColumns: DataTableColumn<Order>[] = ['Phone', 'Street', 'City', 'Country', 'Weight', 'Packed by', 'Coupon', 'Note'].map((title) => ({
  key: title,
  title,
  getValue: () => (title === 'Phone' ? '555 0142' : 'None'),
}));

const FILES = [
  { id: 1, name: 'Old logo' },
  { id: 2, name: 'Floor plan' },
  { id: 3, name: 'Budget 2024' },
];

const showFiles = (caption: string, action?: React.ReactNode) =>
  function ChosenFiles() {
    return (
      <DataTable
        caption={caption}
        columns={[{ key: 'name', title: 'File', isRowHeader: true }]}
        data={FILES}
        isSelectable
        defaultSelectedIds={[1, 2, 3]}
        renderBulkActions={action ? () => action : undefined}
      />
    );
  };

/* Rows from the middle of a long table, as people see them after they scroll. */
const STOCK = [
  ['Notebook', '40', '12'],
  ['Pencil', '310', '85'],
  ['Ruler', '64', '30'],
  ['Stapler', '18', '20'],
];

function ScrolledStock({ hasNames }: { hasNames: boolean }): React.ReactElement {
  return (
    <div className="superui-data-table">
      <div className="superui-data-table__wrapper">
        <table className="superui-data-table__table">
          {hasNames && (
            <thead className="superui-data-table__thead">
              <tr className="superui-data-table__tr">
                {['Product', 'In stock', 'Sold'].map((name, column) => (
                  <th key={name} scope="col" className={`superui-data-table__th${column ? ' superui-data-table__cell--end' : ''}`}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="superui-data-table__tbody">
            {STOCK.map((cells) => (
              <tr key={cells[0]} className="superui-data-table__tr">
                {cells.map((cell, column) => (
                  <td key={column} className={`superui-data-table__td${column ? ' superui-data-table__cell--end' : ''}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const TEAM = [
  { id: 1, name: 'Ada Reed', team: 'Design' },
  { id: 2, name: 'Omar Haddad', team: 'Sales' },
  { id: 3, name: 'Mei Tanaka', team: 'Support' },
];
const teamColumns: DataTableColumn<(typeof TEAM)[number]>[] = [
  { key: 'name', title: 'Name', isRowHeader: true },
  { key: 'team', title: 'Team', type: 'category' },
];

const showTypo = (words: { noMatchTitle: string; noMatchText: string }) =>
  function Typo() {
    return (
      <DataTable
        caption="Orders this month"
        columns={orderColumns.slice(0, 2)}
        data={ORDERS}
        isSearchable
        defaultSearch="habror"
        labels={words}
      />
    );
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => <DataTable caption="Orders today" columns={orderColumns} data={ORDERS} />,
      reason: 'All columns are in sight. The rest is on the page of the order.',
    },
    dont: {
      show: () => <DataTable caption="Orders today" columns={[...orderColumns.slice(0, 2), ...extraColumns, orderColumns[2]]} data={ORDERS} />,
      reason: 'With eleven columns, people scroll sideways to find the total.',
    },
  },
  {
    isFull: true,
    do: {
      show: showFiles(
        'Files from last year',
        <Button kind="secondary" size="xsmall">
          Download
        </Button>,
      ),
      reason: 'The button shows up when people need it, right above the rows.',
    },
    dont: {
      show: showFiles('Files from last year'),
      reason: 'The boxes are checked, and nothing says what people can do now.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => <ScrolledStock hasNames />,
      reason: 'With a height, the names stay. People know the numbers on row 60 too.',
    },
    dont: {
      show: () => <ScrolledStock hasNames={false} />,
      reason: 'The names scrolled away. Is 40 what is left, or what was sold?',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <DataTable caption="The team" columns={teamColumns} data={TEAM} />,
      reason: 'People see a few rows at a glance.',
    },
    dont: {
      show: () => (
        <DataTable
          caption="The team"
          columns={teamColumns.map((column) => ({ ...column, isFilterable: true }))}
          data={TEAM}
          isSearchable
          defaultPageSize={5}
          pageSizeOptions={[5, 10]}
        />
      ),
      reason: 'The tools take more room than the three rows.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <DataTable
          caption="People in the project"
          columns={teamColumns}
          data={TEAM}
          renderRowActions={(row) => (
            <MenuButton
              kind="tertiary"
              size="xsmall"
              shape="square"
              align="end"
              showArrow={false}
              aria-label={`More for ${row.name}`}
              items={[{ label: 'Send message' }, { label: 'Change team' }]}
            >
              <MoreHorizIcon />
            </MenuButton>
          )}
        />
      ),
      reason: 'The menu is quiet, and new people see that it is there.',
    },
    dont: {
      show: () => <DataTable caption="People in the project" columns={teamColumns} data={TEAM} renderRowActions={() => null} />,
      reason: 'It only shows under the mouse, so many people never find it.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Action labels': [
    {
      isFull: true,
      do: {
        show: showFiles(
          'Files to delete',
          <Button kind="dangerSecondary" size="xsmall">
            Delete 3 files
          </Button>,
        ),
        reason: 'The number makes it hard to delete too much.',
      },
      dont: {
        show: showFiles(
          'Files to delete',
          <Button kind="dangerSecondary" size="xsmall">
            Delete
          </Button>,
        ),
        reason: 'It could mean one file, or all of them.',
      },
    },
  ],
  'Empty states': [
    {
      isFull: true,
      do: {
        show: showTypo({ noMatchTitle: 'No order for “habror”', noMatchText: 'Check the spelling, or try another word.' }),
        reason: 'People see their typo, and one button brings all orders back.',
      },
      dont: {
        show: showTypo({ noMatchTitle: 'No data', noMatchText: '' }),
        reason: 'It sounds as if there were no orders at all.',
      },
    },
  ],
};
