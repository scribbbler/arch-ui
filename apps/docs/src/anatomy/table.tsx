import React from 'react';
import { Table, Tbody, Td, Th, Thead, Tr } from '../../../../packages/components/src/Table';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <Table caption="Orders">
        <Thead>
          <Tr>
            <Th scope="col" sort="asc" onSort={nothing}>
              Order
            </Th>
            <Th scope="col">Status</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Th scope="row">1042</Th>
            <Td>Sent</Td>
          </Tr>
          <Tr>
            <Th scope="row">1043</Th>
            <Td>In review</Td>
          </Tr>
        </Tbody>
      </Table>
    ),
    parts: [
      { name: 'Caption', need: 'required', use: 'Names the table.', find: 'caption', side: 'start' },
      {
        name: 'Column heading',
        need: 'required',
        use: 'Names a column.',
        find: '.superui-thead .superui-th:last-child',
        side: 'end',
      },
      {
        name: 'Sort button',
        need: 'optional',
        use: 'Puts the rows in order.',
        find: '.superui-table-sort',
        side: 'start',
      },
      { name: 'Row heading', need: 'optional', use: 'Names a row.', find: 'tbody th', side: 'start' },
      { name: 'Cell', need: 'required', use: 'One value.', find: 'tbody tr:last-child td', side: 'end' },
    ],
  },
] satisfies AnatomyData;
