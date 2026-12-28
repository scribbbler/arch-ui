import React from 'react';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Pagination } from '../../../../packages/components/src/Pagination';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import type { Pair } from '../components/Pairs';

interface ResultList {
  /** The name of the pages, for screen readers. */
  name: string;
  title: React.ReactNode;
  rows: string[];
  page?: number;
  totalPages?: number;
  /** Above the rows, or nowhere. Without it they are below. */
  pages?: 'above' | 'none';
}

/** A few rows of a list, and its pages. */
const show = ({ name, title, rows, page = 1, totalPages = 3, pages }: ResultList) =>
  function Results() {
    const numbers = <Pagination size="xsmall" aria-label={name} totalPages={totalPages} currentPage={page} />;
    return (
      <Stack gap="spacing-component-medium">
        {typeof title === 'string' ? <Label>{title}</Label> : title}
        {pages === 'above' && numbers}
        {rows.length > 0 ? (
          <List>
            {rows.map((row) => (
              <ListItem key={row} sublist>
                {row}
              </ListItem>
            ))}
          </List>
        ) : (
          <Paragraph color="color-text-subtle">Nothing on this page</Paragraph>
        )}
        {!pages && numbers}
      </Stack>
    );
  };

const RECIPES = ['Lentil soup', 'Lemon cake', 'Rice with peas'];
const invoices = (first: number) => [0, 1, 2].map((more) => `Invoice ${first + more}`);
const size = (
  <Inline>
    <Tag variant="info">Size 42</Tag>
  </Inline>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: show({ name: 'Pages of recipes', title: 'Recipes', rows: RECIPES }),
      reason: 'At the end of the list, people go straight on to page 2.',
    },
    dont: {
      show: show({ name: 'Recipes', title: 'Recipes', rows: RECIPES, pages: 'above' }),
      reason: 'At the end of the list there is nothing. People scroll all the way up.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ name: 'No pages', title: 'Your orders', rows: ['Desk lamp', 'Two chairs'], pages: 'none' }),
      reason: 'Everything fits on one page, so there is nothing to turn.',
    },
    dont: {
      show: show({ name: 'One page', title: 'Your orders', rows: ['Desk lamp', 'Two chairs'], totalPages: 1 }),
      reason: 'Two gray arrows and a 1 make people look for more.',
    },
  },
  {
    do: {
      show: () => <Pagination aria-label="Pages of tents" hasPagePicker totalPages={12} defaultPage={3} />,
      reason: 'People see where they are, and how much is left.',
    },
    dont: {
      show: () => (
        <Inline gap="spacing-component-xsmall">
          <Button kind="tertiary" size="small" aria-label="Prev" startEnhancer={<ChevronLeftIcon />} />
          <Button kind="tertiary" size="small" aria-label="Next" startEnhancer={<ChevronRightIcon />} />
        </Inline>
      ),
      reason: 'With two arrows only, nobody knows if there are 3 pages or 300.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ name: 'Pages of shoes', title: size, rows: ['Running shoes', 'Rain boots'], totalPages: 2 }),
      reason: 'After a new filter, people see the first page of the new results.',
    },
    dont: {
      show: show({ name: 'Shoes', title: size, rows: [], page: 7, totalPages: 2 }),
      reason: 'People are still on page 7, but now there are only 2. It looks as if nothing was found.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ name: 'Pages of invoices', title: 'Invoices, page 2', rows: invoices(1011), pages: 'none' }),
      reason: 'A new page starts at its top, so people see the first new row.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <List>
            {invoices(1018).map((row) => (
              <ListItem key={row} sublist>
                {row}
              </ListItem>
            ))}
          </List>
          <Pagination size="xsmall" aria-label="Invoices" totalPages={3} currentPage={2} />
        </Stack>
      ),
      reason: 'People are still at the end of the page. They have to scroll up each time.',
    },
  },
] satisfies Pair[];
