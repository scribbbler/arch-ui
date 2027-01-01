/* The live examples on the page of Data table. */
import React, { useState } from 'react';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { Button } from '../../../../packages/components/src/Button';
import { DataTable, type DataTableColumn } from '../../../../packages/components/src/DataTable';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import { MenuButton } from '../../../../packages/components/src/MenuButton';
import { Tag, type TagProps } from '../../../../packages/components/src/Tag';

interface FileRow {
  id: number;
  name: string;
  folder: string;
  size: number;
  day: string;
  isShared: boolean;
}

const KINDS = ['Report', 'Invoice', 'Contract', 'Photo', 'Budget', 'Plan', 'Notes'];
const FOLDERS = ['Finance', 'Design', 'Legal'];

const makeFiles = (count: number): FileRow[] =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `${KINDS[index % 7]} ${index + 1}`,
    folder: FOLDERS[index % 3],
    size: [4, 6, 2, 10, 6, 5, 10][index % 7],
    day: `2026-0${1 + (index % 9)}-${String(1 + ((index * 5) % 28)).padStart(2, '0')}`,
    isShared: index % 4 === 0,
  }));

const files = makeFiles(48);
const manyFiles = makeFiles(10000);

const columns: DataTableColumn<FileRow>[] = [
  { key: 'name', title: 'File', type: 'text', sortable: true, isRowHeader: true },
  { key: 'folder', title: 'Folder', type: 'category', sortable: true, isFilterable: true },
  { key: 'size', title: 'Size (MB)', type: 'number', sortable: true, isFilterable: true },
  { key: 'day', title: 'Changed', type: 'date', sortable: true, isFilterable: true },
  { key: 'isShared', title: 'Shared', type: 'boolean', isFilterable: true },
];

export function Files(): React.ReactElement {
  return (
    <DataTable
      caption="Files"
      paginationLabels={{ pagination: 'Pages of files' }}
      columns={columns}
      data={files}
      sortable
      isSearchable
      defaultPageSize={8}
    />
  );
}

const uploads = manyFiles
  .slice(0, 200)
  .map((row) => ({ ...row, uploaded: `${row.day}T${String(7 + (row.id % 14)).padStart(2, '0')}:30` }));

const uploadColumns: DataTableColumn<(typeof uploads)[number]>[] = [
  { key: 'name', title: 'File', type: 'text', isRowHeader: true },
  { key: 'folder', title: 'Folder', type: 'category', isFilterable: true, canFilterExcept: true },
  { key: 'size', title: 'Size (MB)', type: 'number', isFilterable: true, filterBars: true },
  {
    key: 'uploaded',
    title: 'Uploaded',
    type: 'date',
    isFilterable: true,
    dateFilters: ['weekday', 'month', 'quarter', 'time'],
  },
];

export function FilteredFiles(): React.ReactElement {
  return (
    <DataTable
      caption="Files from this year"
      paginationLabels={{ pagination: 'Pages of files from this year' }}
      columns={uploadColumns}
      data={uploads}
      defaultPageSize={5}
      defaultFilters={{
        folder: { type: 'category', in: ['Legal'], isExcept: true },
        uploaded: { type: 'date', part: 'weekday', in: [6, 0] },
      }}
    />
  );
}

export function SelectedFiles(): React.ReactElement {
  const [rows, setRows] = useState(files);
  return (
    <DataTable
      caption="Files to clean up"
      paginationLabels={{ pagination: 'Pages of files to clean up' }}
      columns={columns.map((column) => ({ ...column, isFilterable: false }))}
      data={rows}
      sortable
      isSelectable
      defaultSelectedIds={[1, 3]}
      defaultPageSize={5}
      renderBulkActions={({ selectedIds }) => (
        <Button
          kind="dangerSecondary"
          size="xsmall"
          onClick={() => setRows(rows.filter(({ id }) => !selectedIds.includes(id)))}
        >
          {`Delete ${selectedIds.length} ${selectedIds.length === 1 ? 'file' : 'files'}`}
        </Button>
      )}
      renderRowActions={(row) => (
        <MenuButton
          kind="tertiary"
          size="xsmall"
          shape="square"
          align="end"
          showArrow={false}
          aria-label={`More for ${row.name}`}
          items={[{ label: row.isShared ? 'Stop sharing' : 'Share' }]}
          onItemSelect={() =>
            setRows(rows.map((other) => (other.id === row.id ? { ...row, isShared: !row.isShared } : other)))
          }
        >
          <MoreHorizIcon />
        </MenuButton>
      )}
    />
  );
}

const wideColumns: DataTableColumn<FileRow>[] = [
  { key: 'name', title: 'File', type: 'text', isRowHeader: true, isPinned: true, minWidth: '120px' },
  { key: 'folder', title: 'Folder', type: 'category', minWidth: '120px' },
  { key: 'size', title: 'Size (MB)', type: 'number', minWidth: '80px' },
  { key: 'day', title: 'Changed', type: 'date', minWidth: '140px' },
  { key: 'by', title: 'Added by', getValue: (row) => ['Ada', 'Omar', 'Mei', 'Lucia'][row.id % 4], minWidth: '120px' },
  {
    key: 'notes',
    title: 'Notes',
    getValue: (row) => (row.id % 3 ? '' : 'Ask Omar before you share this one.'),
    minWidth: '320px',
  },
];

export function SharedFiles(): React.ReactElement {
  return <DataTable caption="Shared files" columns={wideColumns} data={files.slice(0, 5)} resizable lines="grid" />;
}

export function ManyFiles(): React.ReactElement {
  return <DataTable caption="All files" columns={columns} data={manyFiles} sortable isSearchable maxHeight="360px" />;
}

interface PageRow {
  id: number;
  name: string;
}

const visits: PageRow[] = ['Home', 'Prices', 'Blog', 'Support', 'About us', 'Contact'].map((name, index) => ({
  id: index + 1,
  name,
}));

const visitColumns: DataTableColumn<PageRow>[] = [
  { key: 'name', title: 'Page', type: 'text', isRowHeader: true, isPinned: true, minWidth: '112px' },
  ...Array.from(
    { length: 59 },
    (_, index): DataTableColumn<PageRow> => ({
      key: `t${index}`,
      title: `${Math.floor(index / 6)}:${index % 6}0`,
      type: 'number',
      getValue: (row) => 20 + index * 18 + ((row.id * 7) % 30),
      minWidth: '72px',
    }),
  ),
];

export function Visits(): React.ReactElement {
  return (
    <DataTable caption="Visits every ten minutes" columns={visitColumns} data={visits} isColumnWindowed lines="vertical" />
  );
}

export function NoFiles(): React.ReactElement {
  return (
    <DataTable
      caption="New files"
      columns={columns}
      data={[]}
      emptyState={
        <EmptyState
          size="small"
          level={4}
          title="No files yet"
          description="Upload one to see it here."
          action={<Button size="small">Upload file</Button>}
        />
      }
    />
  );
}

export function LoadingFiles(): React.ReactElement {
  return (
    <DataTable
      caption="Old files"
      columns={columns.slice(0, 3).map((column) => ({ ...column, isFilterable: false }))}
      data={[]}
      loading
      loadingRows={3}
    />
  );
}

interface Order {
  id: number;
  customer: string;
  day: string;
  state: string;
  total: number;
}

const STATES: Record<string, TagProps['variant']> = { Sent: 'success', Packing: 'info', Late: 'danger' };
const ORDERS: Order[] = [
  { id: 2041, customer: 'Ada Reed', day: '2026-03-12', state: 'Packing', total: 48.5 },
  { id: 2042, customer: 'Omar Haddad', day: '2026-03-12', state: 'Late', total: 112 },
  { id: 2043, customer: 'Mei Tanaka', day: '2026-03-13', state: 'Sent', total: 19.9 },
  { id: 2044, customer: 'Lucia Ferri', day: '2026-03-14', state: 'Packing', total: 260 },
  { id: 2045, customer: 'Jonas Berg', day: '2026-03-14', state: 'Sent', total: 35 },
  { id: 2046, customer: 'Priya Nair', day: '2026-03-15', state: 'Packing', total: 74.25 },
];

/** Orders someone packs today. On a phone there are only the columns that matter there. */
export function Orders({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const all: DataTableColumn<Order>[] = [
    { key: 'id', title: 'Order', type: 'text', isRowHeader: true, sortable: true },
    { key: 'customer', title: 'Customer', type: 'text', sortable: true },
    { key: 'day', title: 'Ordered', type: 'date', sortable: true },
    {
      key: 'state',
      title: 'Status',
      type: 'category',
      isFilterable: true,
      render: (_, row) => <Tag variant={STATES[row.state]}>{row.state}</Tag>,
    },
    { key: 'total', title: 'Total ($)', type: 'number', sortable: true, format: (_, row) => row.total.toFixed(2) },
  ];
  return (
    <DataTable
      caption={isNarrow ? 'Orders to pack' : 'Orders this week'}
      columns={isNarrow ? all.filter(({ key }) => ['id', 'customer', 'state'].includes(key)) : all}
      data={ORDERS}
      sortable
      isSearchable
      isSelectable={!isNarrow}
      renderBulkActions={({ selectedIds }) => (
        <Button size="xsmall">
          {`Print ${selectedIds.length} ${selectedIds.length === 1 ? 'label' : 'labels'}`}
        </Button>
      )}
    />
  );
}
