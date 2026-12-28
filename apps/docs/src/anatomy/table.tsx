import React from 'react';
import { Table, Tbody, Td, Tfoot, Th, Thead, Tr } from '../../../../packages/components/src/Table';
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
            <Th scope="col">Price</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Th scope="row">1042</Th>
            <Td>$40</Td>
          </Tr>
          <Tr>
            <Th scope="row">1043</Th>
            <Td>$25</Td>
          </Tr>
        </Tbody>
        <Tfoot>
          <Tr>
            <Th scope="row">Total</Th>
            <Td>$65</Td>
          </Tr>
        </Tfoot>
      </Table>
    ),
    parts: [
      {
        name: 'Caption',
        need: 'required',
        use: 'Names the table.',
        find: 'caption',
        side: 'start',
      },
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
      {
        name: 'Row heading',
        need: 'optional',
        use: 'Names a row.',
        find: 'tbody th',
        side: 'start',
      },
      {
        name: 'Cell',
        need: 'required',
        use: 'One value.',
        find: 'tbody tr:last-child td',
        side: 'end',
      },
      {
        name: 'Footer row',
        need: 'optional',
        use: 'Adds the rows up, such as a total.',
        find: 'tfoot tr',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
