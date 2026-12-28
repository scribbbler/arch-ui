import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { DataTable } from '../../../../packages/components/src/DataTable';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import { Table, TableEmptyRow, Tbody, Td, Th, Thead, Tr } from '../../../../packages/components/src/Table';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/table.css';

interface Drawing {
  caption: string;
  /** Leave it out for a table whose columns have no names. */
  headings?: string[];
  rows: string[][];
  /** A class for each column. */
  classes?: (string | undefined)[];
  maxHeight?: string;
  children?: React.ReactNode;
}

const show = ({ caption, headings, rows, classes = [], maxHeight, children }: Drawing) =>
  function SmallTable() {
    return (
      <Table caption={caption} size="small" maxHeight={maxHeight}>
        {headings && (
          <Thead>
            <Tr>
              {headings.map((heading, column) => (
                <Th key={heading} scope="col" className={classes[column]}>
                  {heading}
                </Th>
              ))}
            </Tr>
          </Thead>
        )}
        <Tbody>
          {rows.map((cells) => (
            <Tr key={cells.join()}>
              {cells.map((cell, column) => (
                <Td key={column} className={classes[column]}>
                  {cell}
                </Td>
              ))}
            </Tr>
          ))}
          {children}
        </Tbody>
      </Table>
    );
  };

const CUSTOMERS = ['Harbor Books', 'North Design', 'Green Office', 'Lake Hotel', 'Corner Bakery'];
const orders = Array.from({ length: 300 }, (_, index) => ({ id: 1001 + index, customer: CUSTOMERS[index % CUSTOMERS.length] }));
const orderCells = orders.slice(0, 14).map(({ id, customer }) => [String(id), customer]);

const NOTES = [
  ['March 12, 2026', 'New screens for the front desk'],
  ['April 3, 2026', 'Chairs for the meeting room'],
];
const COSTS = ['Stamps', 'Chairs', 'Laptop'];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <DataTable
          caption="Orders this year"
          columns={[
            { key: 'id', title: 'Order', isRowHeader: true },
            { key: 'customer', title: 'Customer' },
          ]}
          data={orders}
          isSearchable
          isHeaderPinned
          maxHeight="200px"
        />
      ),
      reason: 'From about 50 rows, people need a search. A data table has one.',
    },
    dont: {
      show: show({ caption: 'Orders this year', headings: ['Order', 'Customer'], rows: orderCells, maxHeight: '280px' }),
      reason: 'Nobody finds one order in a wall of 300 rows.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({
        caption: 'What we bought',
        headings: ['Date', 'Note'],
        rows: NOTES,
        classes: ['docs-table-one-line'],
      }),
      reason: 'The dates stay whole, and the long note takes two lines.',
    },
    dont: {
      show: show({ caption: 'What we bought', headings: ['Date', 'Note'], rows: NOTES }),
      reason: 'A date on two lines is hard to read.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({
        caption: 'Office costs in March',
        headings: ['What', 'Price ($)'],
        rows: ['8.50', '120.00', '1,340.00'].map((price, index) => [COSTS[index], price]),
        classes: [undefined, 'docs-table-number'],
      }),
      reason: 'At the end of the column, the largest number is easy to see.',
    },
    dont: {
      show: show({
        caption: 'Office costs in March',
        headings: ['What', 'Price ($)'],
        rows: ['8.5', '120', '1,340.00'].map((price, index) => [COSTS[index], price]),
      }),
      reason: 'The dots don’t line up, so people have to count the digits.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({
        caption: 'Open invoices',
        headings: ['Client', 'Invoice', 'Due'],
        rows: [
          ['Harbor Books', '1042', 'May 12'],
          ['North Design', '1043', 'May 14'],
        ],
      }),
      reason: 'The name comes first, so people know which row they read.',
    },
    dont: {
      show: show({
        caption: 'Open invoices',
        headings: ['Invoice', 'Due', 'Client'],
        rows: [
          ['1042', 'May 12', 'Harbor Books'],
          ['1043', 'May 14', 'North Design'],
        ],
      }),
      reason: 'People read two numbers before they know whose they are.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({
        caption: 'Hours this week',
        headings: ['Name', 'Planned', 'Worked'],
        rows: [
          ['Ada Reed', '40', '38'],
          ['Omar Haddad', '12', '16'],
        ],
      }),
      reason: 'The line above and the column names say what the numbers are.',
    },
    dont: {
      show: show({
        caption: 'Table 1',
        rows: [
          ['Ada Reed', '40', '38'],
          ['Omar Haddad', '12', '16'],
        ],
      }),
      reason: 'Without names, 40 and 12 could be hours, dollars or people.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({
        caption: 'Tasks for Omar',
        headings: ['Task', 'Due'],
        rows: [],
        children: (
          <TableEmptyRow columns={2}>
            <EmptyState
              size="small"
              level={3}
              title="No tasks for Omar"
              action={
                <Button kind="secondary" size="small">
                  Show all tasks
                </Button>
              }
            />
          </TableEmptyRow>
        ),
      }),
      reason: 'It says why there are no rows, and the button brings them back.',
    },
    dont: {
      show: show({ caption: 'Tasks for Omar', headings: ['Task', 'Due'], rows: [] }),
      reason: 'An empty frame looks as if something broke.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Column names': [
    {
      isFull: true,
      do: {
        show: show({
          caption: 'Parcels for today',
          headings: ['Parcel', 'Weight (kg)'],
          rows: [
            ['Books', '4'],
            ['Lamp', '2'],
            ['Printer', '11'],
          ],
        }),
        reason: 'The unit is in the column name, so people read it once.',
      },
      dont: {
        show: show({
          caption: 'Parcels for today',
          headings: ['Parcel', 'Weight'],
          rows: [
            ['Books', '4 kg'],
            ['Lamp', '2 kg'],
            ['Printer', '11 kg'],
          ],
        }),
        reason: 'The same two letters in every row hide the numbers.',
      },
    },
  ],
  'Empty cells': [
    {
      isFull: true,
      do: {
        show: show({
          caption: 'Parcels for Friday',
          headings: ['Parcel', 'Weight (kg)'],
          rows: [
            ['Books', '4'],
            ['Desk', 'Not weighed yet'],
          ],
        }),
        reason: 'It says why there is no number, and that one will come.',
      },
      dont: {
        show: show({
          caption: 'Parcels for Friday',
          headings: ['Parcel', 'Weight (kg)'],
          rows: [
            ['Books', '4'],
            ['Desk', 'N/A'],
          ],
        }),
        reason: 'Many people don’t know what “N/A” means.',
      },
    },
  ],
};
