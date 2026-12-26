import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { Button, DataTable, EmptyState, MenuButton, type DataTableColumn } from '@superuikit/components';

const sampleColumns = [
  { key: 'name', title: 'Name', sortable: true },
  { key: 'email', title: 'Email' },
  { key: 'role', title: 'Role', sortable: true },
];

const sampleData = [
  { name: 'Alice Johnson', email: 'alice@example.com', role: 'Engineer' },
  { name: 'Bob Smith', email: 'bob@example.com', role: 'Designer' },
  { name: 'Carol Williams', email: 'carol@example.com', role: 'Manager' },
  { name: 'David Brown', email: 'david@example.com', role: 'Engineer' },
];

const meta = {
  title: 'Data and Tables/DataTable',
  component: DataTable,
  argTypes: {
    sortable: { control: 'boolean' },
    resizable: { control: 'boolean' },
    loading: { control: 'boolean' },
    emptyMessage: { control: 'text' },
  },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    columns: sampleColumns,
    data: sampleData,
  },
};

export const Sortable: Story = {
  args: {
    columns: sampleColumns,
    data: sampleData,
    sortable: true,
  },
};

export const Loading: Story = {
  args: {
    columns: sampleColumns,
    data: sampleData,
    loading: true,
  },
};

export const Empty: Story = {
  args: {
    columns: sampleColumns,
    data: [],
    emptyMessage: 'No records found.',
  },
};

/* ─── A studio's firings ─────────────────────────────────────────────────────── */

const kinds = ['Bisque', 'Glaze', 'Raku', 'Porcelain', 'Test tiles', 'Slow cool', 'Salt'];
const makeFirings = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `${kinds[index % 7]} ${index + 1}`,
    kiln: ['Large', 'Small', 'Yard'][index % 3],
    cone: [4, 6, -6, 10, 6, 5, 10][index % 7],
    day: `2026-0${1 + (index % 9)}-${String(1 + ((index * 5) % 28)).padStart(2, '0')}`,
    isShared: index % 4 === 0,
    notes: index % 5 === 0 ? 'Two mugs cracked on the lower shelf, so leave more room next time.' : '',
  }));

const firings = makeFirings(48);
const manyFirings = makeFirings(10000);

const firingColumns: DataTableColumn[] = [
  { key: 'name', title: 'Firing', type: 'text', sortable: true, isRowHeader: true },
  { key: 'kiln', title: 'Kiln', type: 'category', sortable: true, isFilterable: true },
  { key: 'cone', title: 'Cone', type: 'number', sortable: true, isFilterable: true },
  { key: 'day', title: 'Day', type: 'date', sortable: true, isFilterable: true },
  { key: 'isShared', title: 'Shared', type: 'boolean', isFilterable: true },
];
const wideColumns = firingColumns
  .map((column) => (column.key === 'name' ? { ...column, isPinned: true } : column))
  .concat({ key: 'notes', title: 'Notes', type: 'text', minWidth: '320px' });

const firingArgs = { caption: 'Firings', columns: firingColumns, data: firings, sortable: true };

export const SearchAndFilter: Story = {
  args: {
    ...firingArgs,
    isSearchable: true,
    defaultPageSize: 8,
    defaultFilters: { kiln: { type: 'category', in: ['Large', 'Small'] } },
  },
};

export const SelectAndAct: Story = {
  args: {
    ...firingArgs,
    isSelectable: true,
    defaultSelectedIds: [1, 3],
    defaultPageSize: 8,
    pageSizeOptions: [8, 16, 48],
    renderBulkActions: ({ clearSelection }) => (
      <Button kind="dangerSecondary" size="mini" onClick={clearSelection}>
        Delete
      </Button>
    ),
    renderRowActions: (row) => (
      <MenuButton
        kind="tertiary"
        size="mini"
        shape="square"
        align="end"
        showArrow={false}
        aria-label={`More for ${row.name}`}
        items={[{ label: 'Open' }, { label: 'Make a copy' }, { label: 'Delete', danger: true }]}
      >
        <MoreHorizIcon />
      </MenuButton>
    ),
  },
};

export const MoreFilters: Story = {
  args: {
    caption: 'Firings',
    columns: [
      { key: 'name', title: 'Firing', type: 'text', isRowHeader: true },
      { key: 'kiln', title: 'Kiln', type: 'category', isFilterable: true, canFilterExcept: true },
      { key: 'cone', title: 'Cone', type: 'number', isFilterable: true, filterBars: true },
      { key: 'day', title: 'Day', type: 'date', isFilterable: true, dateFilters: ['weekday', 'month', 'quarter', 'half', 'year', 'time'] },
    ],
    data: firings,
    defaultPageSize: 8,
    defaultFilters: {
      kiln: { type: 'category', in: ['Yard'], isExcept: true },
      day: { type: 'date', part: 'weekday', in: [0, 6] },
    },
  },
};

export const RowActionsOnHover: Story = {
  args: {
    ...firingArgs,
    defaultPageSize: 8,
    showRowActions: 'hover',
    renderRowActions: (row) => (
      <Button kind="secondary" size="mini" aria-label={`Open ${row.name}`}>
        Open
      </Button>
    ),
  },
};

export const NoMatch: Story = {
  args: { ...firingArgs, isSearchable: true, defaultSearch: 'teapot' },
};

export const OwnEmptyState: Story = {
  args: {
    ...firingArgs,
    data: [],
    emptyState: (
      <EmptyState
        size="small"
        level={3}
        title="No firings yet"
        description="Plan one to see it here."
        action={<Button size="compact">Plan a firing</Button>}
      />
    ),
  },
};

export const LoadingRows: Story = {
  args: { ...firingArgs, data: [], loading: true, loadingRows: 5 },
};

export const PinnedAndResizable: Story = {
  args: { ...firingArgs, columns: wideColumns, data: firings.slice(0, 8), resizable: true, lines: 'grid', markedRowId: 3 },
};

export const SixtyColumns: Story = {
  args: {
    caption: 'Heat every ten minutes',
    columns: [
      { key: 'name', title: 'Firing', type: 'text', isRowHeader: true, isPinned: true },
      ...Array.from({ length: 59 }, (_, index): DataTableColumn => ({
        key: `t${index}`,
        title: `${Math.floor(index / 6)}:${index % 6}0`,
        type: 'number',
        sortable: true,
        getValue: (row) => 20 + index * 18 + ((row.id * 7) % 30),
        minWidth: '72px',
      })),
    ],
    data: manyFirings.slice(0, 1000),
    sortable: true,
    isSelectable: true,
    isColumnWindowed: true,
    maxHeight: '480px',
  },
};

export const TenThousandRows: Story = {
  args: { ...firingArgs, data: manyFirings, isSearchable: true, isSelectable: true, isStriped: true, maxHeight: '480px' },
};
