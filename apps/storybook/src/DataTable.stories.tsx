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

/* ─── A team's projects ─────────────────────────────────────────────────────── */

const kinds = ['Billing update', 'Help center', 'Rebrand', 'Pricing page', 'Team page', 'Site map', 'Search'];
const makeProjects = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `${kinds[index % 7]} ${index + 1}`,
    team: ['Design', 'Sales', 'Web'][index % 3],
    tasks: [4, 6, 2, 10, 6, 5, 10][index % 7],
    day: `2026-0${1 + (index % 9)}-${String(1 + ((index * 5) % 28)).padStart(2, '0')}`,
    isShared: index % 4 === 0,
    notes: index % 5 === 0 ? 'Two links are broken on the second page, so check them before you share it.' : '',
  }));

const projects = makeProjects(48);
const manyProjects = makeProjects(10000);

const projectColumns: DataTableColumn[] = [
  { key: 'name', title: 'Project', type: 'text', sortable: true, isRowHeader: true },
  { key: 'team', title: 'Team', type: 'category', sortable: true, isFilterable: true },
  { key: 'tasks', title: 'Tasks', type: 'number', sortable: true, isFilterable: true },
  { key: 'day', title: 'Day', type: 'date', sortable: true, isFilterable: true },
  { key: 'isShared', title: 'Shared', type: 'boolean', isFilterable: true },
];
const wideColumns = projectColumns
  .map((column) => (column.key === 'name' ? { ...column, isPinned: true } : column))
  .concat({ key: 'notes', title: 'Notes', type: 'text', minWidth: '320px' });

const projectArgs = { caption: 'Projects', columns: projectColumns, data: projects, sortable: true };

export const SearchAndFilter: Story = {
  args: {
    ...projectArgs,
    isSearchable: true,
    defaultPageSize: 8,
    defaultFilters: { team: { type: 'category', in: ['Design', 'Sales'] } },
  },
};

export const SelectAndAct: Story = {
  args: {
    ...projectArgs,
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
    caption: 'Projects',
    columns: [
      { key: 'name', title: 'Project', type: 'text', isRowHeader: true },
      { key: 'team', title: 'Team', type: 'category', isFilterable: true, canFilterExcept: true },
      { key: 'tasks', title: 'Tasks', type: 'number', isFilterable: true, filterBars: true },
      { key: 'day', title: 'Day', type: 'date', isFilterable: true, dateFilters: ['weekday', 'month', 'quarter', 'half', 'year', 'time'] },
    ],
    data: projects,
    defaultPageSize: 8,
    defaultFilters: {
      team: { type: 'category', in: ['Web'], isExcept: true },
      day: { type: 'date', part: 'weekday', in: [0, 6] },
    },
  },
};

export const RowActionsOnHover: Story = {
  args: {
    ...projectArgs,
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
  args: { ...projectArgs, isSearchable: true, defaultSearch: 'payroll' },
};

export const OwnEmptyState: Story = {
  args: {
    ...projectArgs,
    data: [],
    emptyState: (
      <EmptyState
        size="small"
        level={3}
        title="No projects yet"
        description="Start one to see it here."
        action={<Button size="compact">Start a project</Button>}
      />
    ),
  },
};

export const LoadingRows: Story = {
  args: { ...projectArgs, data: [], loading: true, loadingRows: 5 },
};

export const PinnedAndResizable: Story = {
  args: { ...projectArgs, columns: wideColumns, data: projects.slice(0, 8), resizable: true, lines: 'grid', markedRowId: 3 },
};

export const SixtyColumns: Story = {
  args: {
    caption: 'Visits every ten minutes',
    columns: [
      { key: 'name', title: 'Page', type: 'text', isRowHeader: true, isPinned: true },
      ...Array.from({ length: 59 }, (_, index): DataTableColumn => ({
        key: `t${index}`,
        title: `${Math.floor(index / 6)}:${index % 6}0`,
        type: 'number',
        sortable: true,
        getValue: (row) => 20 + index * 18 + ((row.id * 7) % 30),
        minWidth: '72px',
      })),
    ],
    data: manyProjects.slice(0, 1000),
    sortable: true,
    isSelectable: true,
    isColumnWindowed: true,
    maxHeight: '480px',
  },
};

export const TenThousandRows: Story = {
  args: { ...projectArgs, data: manyProjects, isSearchable: true, isSelectable: true, isStriped: true, maxHeight: '480px' },
};
