import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { DataTable } from '../../../../packages/components/src/DataTable';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import { Inline } from '../../../../packages/components/src/Inline';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Pagination } from '../../../../packages/components/src/Pagination';
import { Stack } from '../../../../packages/components/src/Stack';
import { Table, TableEmptyRow, Tbody, Td, Th, Thead, Tr } from '../../../../packages/components/src/Table';
import { Tag } from '../../../../packages/components/src/Tag';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/table.css';

interface Drawing {
  caption: string;
  headings: string[];
  rows: React.ReactNode[][];
  /** Puts the last column at the end, for numbers. */
  hasNumbers?: boolean;
  /** Every cell stays on one line, so a wide table scrolls. */
  isOnOneLine?: boolean;
  children?: React.ReactNode;
}

function SmallTable({ caption, headings, rows, hasNumbers = false, isOnOneLine = false, children }: Drawing): React.ReactElement {
  const getClass = (column: number) => {
    if (hasNumbers && column === headings.length - 1) return 'docs-table-number';
    return isOnOneLine ? 'docs-table-one-line' : undefined;
  };
  return (
    <Table caption={caption} size="small">
      <Thead>
        <Tr>
          {headings.map((heading, column) => (
            <Th key={heading} scope="col" className={getClass(column)}>
              {heading}
            </Th>
          ))}
        </Tr>
      </Thead>
      <Tbody>
        {rows.map((cells, row) => (
          <Tr key={row}>
            {cells.map((cell, column) => (
              <Td key={column} className={getClass(column)}>
                {cell}
              </Td>
            ))}
          </Tr>
        ))}
        {children}
      </Tbody>
    </Table>
  );
}

const show = (drawing: Drawing) => () => <SmallTable {...drawing} />;

const BOOKS = [
  ['The long road', 'B 14', '88-201'],
  ['Bread at home', 'C 02', '88-417'],
  ['Winter birds', 'A 31', '88-533'],
];

const showWeights = (hasNumbers: boolean, ...weights: string[]) =>
  show({
    caption: 'Suitcases',
    headings: ['Whose', 'Weight (kg)'],
    rows: ['Ada', 'Omar', 'Mei'].map((name, index) => [name, weights[index]]),
    hasNumbers,
  });

const TRIPS = [
  { place: 'Oslo', day: 'May 4', price: '$212.00', by: 'Train', who: 'Ada Reed', state: 'Paid' },
  { place: 'Madrid', day: 'May 11', price: '$348.50', by: 'Plane', who: 'Mei Tanaka', state: 'Open' },
  { place: 'Ghent', day: 'May 19', price: '$96.00', by: 'Bus', who: 'Omar Haddad', state: 'Open' },
];

/** What people filtered for, and what is left. */
const showChairs = (children?: React.ReactNode) =>
  function Chairs() {
    return (
      <Stack gap="spacing-component-medium">
        <Inline gap="spacing-component-small">
          <Tag onRemove={nothing}>Green</Tag>
          <Tag onRemove={nothing}>Under $50</Tag>
        </Inline>
        <SmallTable caption="Chairs" headings={['Chair', 'Price ($)']} rows={[]} hasNumbers>
          {children && <TableEmptyRow columns={2}>{children}</TableEmptyRow>}
        </SmallTable>
      </Stack>
    );
  };

const SONGS = ['Morning rain', 'Blue door', 'Slow train', 'Paper boats', 'Last bus', 'Home again'].map((name, index) => ({ id: index + 1, name }));

const download = (
  <Button kind="secondary" size="xsmall">
    Download
  </Button>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: show({ caption: 'Books you lent', headings: ['Book', 'Shelf', 'Code'], rows: BOOKS }),
      reason: 'People look for a title, so it comes first.',
    },
    dont: {
      show: show({
        caption: 'Books you lent',
        headings: ['Code', 'Shelf', 'Book'],
        rows: BOOKS.map(([book, shelf, code]) => [code, shelf, book]),
      }),
      reason: 'Two columns of codes come first, and nobody looks for those.',
    },
  },
  {
    isFull: true,
    do: {
      show: showWeights(true, '9.50', '23.00', '104.25'),
      reason: 'The dots are under each other, so the heaviest one stands out.',
    },
    dont: {
      show: showWeights(false, '9.5', '23', '104.25'),
      reason: 'At a glance, 9.5 looks as heavy as 23.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <List>
          {TRIPS.map(({ place, day, price }) => (
            <ListItem key={place} endEnhancer={<ListItemLabel>{price}</ListItemLabel>}>
              <ListItemLabel description={day}>{place}</ListItemLabel>
            </ListItem>
          ))}
        </List>
      ),
      reason: 'On a phone, a list shows what matters. The rest is one press away.',
    },
    dont: {
      show: show({
        caption: 'Trips',
        headings: ['Place', 'Day', 'Who', 'By', 'State', 'Price ($)'],
        rows: TRIPS.map(({ place, day, who, by, state, price }) => [place, day, who, by, state, price.slice(1)]),
        isOnOneLine: true,
      }),
      reason: 'Six columns don’t fit, so people scroll sideways to find the price.',
    },
  },
  {
    isFull: true,
    do: {
      show: showChairs(
        <EmptyState
          size="small"
          level={3}
          title="No green chairs under $50"
          action={
            <Button kind="secondary" size="small">
              Clear filters
            </Button>
          }
        />,
      ),
      reason: 'It says what people looked for, and one press shows all chairs again.',
    },
    dont: {
      show: showChairs(),
      reason: 'Is it still loading, or are there no chairs at all?',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Row selection': [
    {
      isFull: true,
      do: {
        show: () => (
          <DataTable
            caption="Songs"
            columns={[{ key: 'name', title: 'Song', isRowHeader: true }]}
            data={SONGS}
            isSelectable
            defaultSelectedIds={[1, 2, 3]}
            defaultPage={2}
            defaultPageSize={3}
            paginationLabels={{ pagination: 'Pages of songs' }}
            renderBulkActions={() => download}
          />
        ),
        reason: 'The three songs are on page 1. Here, the number says that they still count.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-medium">
            <Inline>{download}</Inline>
            <SmallTable
              caption="Songs"
              headings={['Song']}
              rows={SONGS.slice(3).map(({ name }) => [<Checkbox key={name}>{name}</Checkbox>])}
            />
            <Pagination aria-label="Pages of songs" totalPages={2} defaultPage={2} />
          </Stack>
        ),
        reason: 'Nothing here is checked. What will people download?',
      },
    },
  ],
};
