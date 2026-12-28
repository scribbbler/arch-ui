/* The live examples on the page of Table data. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
import { Grid } from '../../../../packages/components/src/Grid';
import { Input } from '../../../../packages/components/src/Input';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { TagGroup } from '../../../../packages/components/src/TagGroup';
import { useTableData, type TableDataColumn } from '../../../../packages/components/src/table-data';

interface Product {
  id: number;
  name: string;
  color: string;
  price: number;
}

const products: Product[] = [
  { id: 1, name: 'Notebook', color: 'Brown', price: 10 },
  { id: 2, name: 'Pencil case', color: 'Orange', price: 12 },
  { id: 3, name: 'Folder', color: 'Green', price: 4 },
  { id: 4, name: 'Water bottle', color: 'Green', price: 18 },
  { id: 5, name: 'Pen', color: 'Blue', price: 3 },
];

const columns: TableDataColumn<Product>[] = [
  { key: 'name', type: 'text' },
  { key: 'color', type: 'category' },
  { key: 'price', type: 'number' },
];

export function Products(): React.ReactElement {
  const { search, setSearch, visible, counts } = useTableData({
    rows: products,
    columns,
    defaultSort: { key: 'name', direction: 'asc' },
  });
  return (
    <Stack gap="spacing-component-medium">
      <Input
        aria-label="Search products"
        placeholder="Try green"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div role="status">
        <Paragraph size="small">
          {counts.matching} of {counts.total} products
        </Paragraph>
      </div>
      <List>
        {visible.map(({ id, row }) => (
          <ListItem key={id}>
            {row.name}, {row.color.toLowerCase()}, €{row.price}
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}

const COLORS = ['Blue', 'Brown', 'Green', 'Orange'].map((label) => ({ id: label, label }));

/** The same rows as cards, with a filter in place of a search. */
export function ProductCards({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [chosen, setChosen] = useState<string[]>([]);
  const { visible, counts } = useTableData({
    rows: products,
    columns,
    filters: { color: { type: 'category', in: chosen } },
    defaultSort: { key: 'price', direction: 'asc' },
  });
  return (
    <Box isContainer>
      <Stack gap="spacing-component-large">
        <TagGroup
          aria-label={isNarrow ? 'Color' : 'Color of the product'}
          selectionMode="multiple"
          overflow={isNarrow ? 'scroll' : 'wrap'}
          size={isNarrow ? 'large' : 'medium'}
          tags={COLORS}
          selected={chosen}
          onSelectedChange={setChosen}
        />
        <div role="status">
          <Paragraph size="small">
            {counts.matching} of {counts.total} products
          </Paragraph>
        </div>
        <Grid columns={isNarrow ? 2 : { base: 2, small: 3 }} gap="spacing-component-large">
          {visible.map(({ id, row }) => (
            <Card key={id}>
              <CardHeader>{row.name}</CardHeader>
              <CardBody>
                {row.color}, €{row.price}
              </CardBody>
            </Card>
          ))}
        </Grid>
      </Stack>
    </Box>
  );
}
