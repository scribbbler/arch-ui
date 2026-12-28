import React from 'react';
import { DataTable, type DataTableSize } from '../../../../packages/components/src/DataTable';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small', isPlain: true },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ value }) => (
    <DataTable
      size={value as DataTableSize}
      caption="Invoices"
      getRowId={(row) => row.id}
      columns={[
        { key: 'id', title: 'Invoice' },
        { key: 'status', title: 'Status' },
      ]}
      data={[{ id: '1042', status: 'Paid' }]}
    />
  ),
  show: (size) => (
    <DataTable
      size={size as DataTableSize}
      caption="Invoices"
      getRowId={(row) => row.id}
      columns={[
        { key: 'id', title: 'Invoice' },
        { key: 'status', title: 'Status' },
      ]}
      data={[{ id: '1042', status: 'Paid' }]}
    />
  ),
  width: 'small',
  scale: 'medium',
  measures: [
    {
      name: 'Header padding',
      find: '.superui-data-table.superui-data-table--{size} .superui-data-table__th',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Row padding',
      find: '.superui-data-table.superui-data-table--{size} .superui-data-table__td',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-data-table.superui-data-table--{size} .superui-data-table__td',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-data-table.superui-data-table--{size} .superui-data-table__td:last-child',
      property: 'font-size',
      area: 'text',
      side: 'bottom',
    },
    {
      name: 'Line height',
      find: '.superui-data-table.superui-data-table--{size} .superui-data-table__td:last-child',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-data-table.superui-data-table--{size} .superui-data-table__wrapper',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
