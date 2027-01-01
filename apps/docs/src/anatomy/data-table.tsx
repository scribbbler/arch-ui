import React from 'react';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { DataTable } from '../../../../packages/components/src/DataTable';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'full',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-xsmall">
        <DataTable
          sortable
          caption="Invoices"
          isSearchable
          isSelectable
          getRowName={(row) => row.id}
          getRowId={(row) => row.id}
          selectedIds={['1042']}
          onSelectionChange={nothing}
          renderRowActions={(row) => (
            <Button size="xsmall" kind="tertiary" aria-label={`More for ${row.id}`} startEnhancer={<MoreHorizIcon />} />
          )}
          columns={[
            { key: 'id', title: 'Invoice', sortable: true, isRowHeader: true },
            { key: 'status', title: 'Status', isFilterable: true },
          ]}
          data={[
            { id: '1042', status: 'Paid' },
            { id: '1043', status: 'Open' },
            { id: '1044', status: 'Paid' },
          ]}
          pageSize={2}
        />
      </Box>
    ),
    parts: [
      {
        name: 'Search field',
        need: 'optional',
        use: 'Finds rows by their words.',
        find: '.superui-data-table__search',
        side: 'top',
      },
      {
        name: 'Filter button',
        need: 'optional',
        use: 'Opens the filters.',
        find: '.superui-data-table__toolbar > .superui-button',
        side: 'top',
      },
      {
        name: 'Selection bar',
        need: 'optional',
        use: 'Says how many rows are chosen.',
        find: '.superui-data-table__bar',
        side: 'end',
      },
      {
        name: 'Column heading',
        need: 'required',
        use: 'Names a column. It can sort the rows.',
        find: 'thead th:nth-child(3)',
        side: 'end',
      },
      {
        name: 'Row',
        need: 'required',
        use: 'One thing, with a value in each column.',
        find: 'tbody tr',
      },
      {
        name: 'Checkbox',
        need: 'optional',
        use: 'Chooses the row.',
        find: 'tbody .superui-checkbox__box',
        side: 'start',
      },
      {
        name: 'Row actions',
        need: 'optional',
        use: 'Buttons for one row.',
        find: '.superui-data-table__actions-content',
        side: 'end',
      },
      {
        name: 'Page controls',
        need: 'optional',
        use: 'Go to more rows.',
        find: '.superui-data-table__pages',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
