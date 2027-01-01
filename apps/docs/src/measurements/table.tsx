import React from 'react';
import { Table, Tbody, Td, Th, Thead, Tr, type TableSize } from '../../../../packages/components/src/Table';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium', isPlain: true },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ value }) => (
    <div>
      <Table size={value as TableSize} caption="Orders">
        <Thead>
          <Tr>
            <Th scope="col">Order</Th>
            <Th scope="col">Status</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Td>1042</Td>
            <Td>Sent</Td>
          </Tr>
        </Tbody>
      </Table>
    </div>
  ),
  show: (size) => (
    <Table size={size as TableSize} caption="Orders">
      <Thead>
        <Tr>
          <Th scope="col">Order</Th>
          <Th scope="col">Status</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Td>1042</Td>
          <Td>Sent</Td>
        </Tr>
      </Tbody>
    </Table>
  ),
  width: 'small',
  scale: 'medium',
  measures: [
    {
      name: 'Header padding',
      find: '.superui-table.superui-table--{size} .superui-tr .superui-th',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Row padding',
      find: '.superui-table.superui-table--{size} .superui-tr .superui-td',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-table.superui-table--{size} .superui-tr .superui-td',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-table.superui-table--{size} .superui-tr .superui-td:last-child',
      property: 'font-size',
      area: 'text',
      side: 'bottom',
    },
    {
      name: 'Line height',
      find: '.superui-table.superui-table--{size} .superui-tr .superui-td:last-child',
      property: 'line-height',
      under: 'Text size',
    },
    { name: 'Corners', find: '.superui-table-wrapper', property: 'border-radius', area: 'corner', side: 'end' },
  ],
} satisfies SizeDrawing;
