/* The live examples on the page of Pagination. */
import React, { useState } from 'react';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Pagination, type PaginationProps } from '../../../../packages/components/src/Pagination';
import { Stack } from '../../../../packages/components/src/Stack';

/** Twenty pages. Another number of rows starts at the first page again. */
export function Pages(props: Partial<PaginationProps>): React.ReactElement {
  const [page, setPage] = useState(3);
  const [rows, setRows] = useState(25);
  return (
    <Pagination
      totalPages={20}
      currentPage={page}
      onChange={setPage}
      pageSize={rows}
      onPageSizeChange={(next) => {
        setRows(next);
        setPage(1);
      }}
      {...props}
    />
  );
}

const NAMES = ['Corner café', 'City library', 'Blue Door'];

/** The first rows of each page, with the pages below. */
export function InvoicePages({ name, isNarrow = false }: { name: string; isNarrow?: boolean }): React.ReactElement {
  const [page, setPage] = useState(1);
  const last = 1120 - (page - 1) * 10;
  return (
    <Stack gap="spacing-component-large">
      <List>
        {NAMES.map((customer, index) => (
          <ListItem key={customer}>
            <ListItemLabel description={customer}>{`Invoice ${last - index}`}</ListItemLabel>
          </ListItem>
        ))}
      </List>
      <Pagination
        aria-label={name}
        size={isNarrow ? 'medium' : 'small'}
        hasPagePicker={isNarrow}
        totalPages={12}
        currentPage={page}
        onChange={setPage}
      />
    </Stack>
  );
}
