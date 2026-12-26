import React from 'react';
import { Table, Tbody, Td, Th, Thead, Tr } from '../../../../packages/components/src/Table';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'medium',
  show: () => (
    <Table caption="Orders">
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
        <Tr>
          <Td>1043</Td>
          <Td>In review</Td>
        </Tr>
      </Tbody>
    </Table>
  ),
  measures: [
    {
      name: 'Sides',
      find: '.superui-table .superui-tr .superui-td',
      property: 'padding-inline-start',
      area: 'start',
      side: 'start',
    },
    {
      name: 'Above and below',
      find: '.superui-table .superui-tr .superui-td:last-child',
      property: 'padding-block-start',
      area: 'top',
      side: 'end',
    },
  ],
} satisfies MeasureDrawing;
