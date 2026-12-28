import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
/* Its styles, for the drawing below. A real one would open over the page. */
import '../../../../packages/components/src/Dialog';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { useTableData, type TableDataColumn } from '../../../../packages/components/src/table-data';
import type { Pair, PairGroups } from '../components/Pairs';

interface Product {
  id: number;
  name: string;
}

const KINDS = ['lamp', 'chair', 'desk', 'shelf', 'mirror', 'clock', 'basket', 'stool', 'plant', 'rug'];
const COLORS = ['Red', 'Green', 'Blue', 'White'];
const products: Product[] = Array.from({ length: 340 }, (_, index) => ({
  id: index + 1,
  name: `${COLORS[index % COLORS.length]} ${KINDS[Math.floor(index / 4) % KINDS.length]} ${Math.floor(index / 40) + 1}`,
}));
const columns: TableDataColumn<Product>[] = [{ key: 'name', type: 'text' }];
const PAGE = 3;

function Search({ hasCount }: { hasCount: boolean }): React.ReactElement {
  const { search, setSearch, visible, counts } = useTableData({ rows: products, columns, defaultSearch: 'lamp', defaultPageSize: PAGE });
  return (
    <Stack gap="spacing-component-small">
      <Input aria-label="Find a product" value={search} onChange={(event) => setSearch(event.target.value)} />
      {hasCount && (
        <div role="status">
          <Paragraph size="small">
            {counts.matching} of {counts.total} products
          </Paragraph>
        </div>
      )}
      {visible.map(({ id, row }) => (
        <Paragraph key={id}>{row.name}</Paragraph>
      ))}
    </Stack>
  );
}

/** With one step, the box at the top takes the rows on all pages at once. */
function Selection({ isOneStep = false }: { isOneStep?: boolean }): React.ReactElement {
  const { visible, counts, isSelected, toggleRow, toggleVisible, selectMatching, visibleSelection } = useTableData({
    rows: products,
    columns,
    defaultPageSize: PAGE,
    defaultSelectedIds: products.slice(0, isOneStep ? undefined : PAGE).map(({ id }) => id),
  });
  return (
    <Stack gap="spacing-component-small">
      <Inline gap="spacing-component-small" justify="space-between">
        <Checkbox checked={visibleSelection === 'all'} indeterminate={visibleSelection === 'some'} onChange={toggleVisible}>
          {counts.selected} selected
        </Checkbox>
        {!isOneStep && counts.selected < counts.total && (
          <Button kind="tertiary" size="small" onClick={selectMatching}>
            Select all {counts.total}
          </Button>
        )}
      </Inline>
      {visible.map(({ id, row }) => (
        <Checkbox key={id} checked={isSelected(id)} onChange={() => toggleRow(id)}>
          {row.name}
        </Checkbox>
      ))}
    </Stack>
  );
}

const showQuestion = (title: string) =>
  function Question() {
    return (
      <div className="superui-dialog superui-dialog--danger docs-guidance__in-place">
        <div className="superui-dialog__title">{title}</div>
        <div className="superui-dialog__footer">
          <Button kind="tertiary">Keep them</Button>
          <Button kind="dangerPrimary">Delete</Button>
        </div>
      </div>
    );
  };

export default [
  {
    isFull: true,
    do: { show: () => <Search hasCount />, reason: 'People see how many are left, and that the others are still there.' },
    dont: { show: () => <Search hasCount={false} />, reason: 'The list changes, and nobody knows if this is all of it.' },
  },
  {
    isFull: true,
    do: {
      show: () => <Selection />,
      reason: 'First the rows on this page. Taking all 340 is a step of its own.',
    },
    dont: {
      show: () => <Selection isOneStep />,
      reason: 'One box took 340 products, and people see only three of them.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Questions before an action': [
    {
      isFull: true,
      isStill: true,
      do: { show: showQuestion('Delete 3 products?'), reason: 'People notice when the number is higher than they thought.' },
      dont: { show: showQuestion('Delete?'), reason: 'Some chosen rows are out of sight, and nothing says so.' },
    },
  ],
};
