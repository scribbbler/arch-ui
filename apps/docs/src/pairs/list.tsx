import React from 'react';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import { List, ListHeading, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SearchField } from '../../../../packages/components/src/SearchField';
import { Stack } from '../../../../packages/components/src/Stack';
import { Table, Tbody, Td, Th, Thead, Tr } from '../../../../packages/components/src/Table';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

const PEOPLE = ['Ada Reed', 'Ben Carter', 'Carla Rossi', 'Dora Klein', 'Emil Novak'];

const People = ({ names }: { names: string[] }) => (
  <List>
    {names.map((name) => (
      <ListItem key={name} sublist>
        {name}
      </ListItem>
    ))}
  </List>
);

const PHONES = [
  { name: 'Phone A', price: '€299', weight: '160 g', screen: '15 cm' },
  { name: 'Phone B', price: '€349', weight: '182 g', screen: '17 cm' },
];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    do: {
      show: () => (
        <List>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel description="Today">Report</ListItemLabel>
          </ListItem>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel description="Yesterday">Invoice</ListItemLabel>
          </ListItem>
        </List>
      ),
      reason: 'Every row has the same parts in the same place.',
    },
    dont: {
      show: () => (
        <List>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel description="Today">Report</ListItemLabel>
          </ListItem>
          <ListItem>
            <ListItemLabel>Yesterday: Invoice</ListItemLabel>
          </ListItem>
        </List>
      ),
      reason: 'People have to search each row again.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <EmptyState size="small" title="No orders yet" description="What you buy shows up here." />,
      reason: 'People know that nothing is broken, and when this changes.',
    },
    dont: {
      show: () => (
        <List>
          <ListHeading heading="Your orders" />
        </List>
      ),
      reason: 'Only a heading and white space. It looks as if the page is still loading.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <SearchField aria-label="Search people" placeholder="Search people" value="car" onChange={nothing} />
          <People names={['Ben Carter', 'Carla Rossi']} />
        </Stack>
      ),
      reason: 'With more than 20 rows, a search takes people there in three letters.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <People names={PEOPLE} />
          <Paragraph size="small">85 more people below</Paragraph>
        </Stack>
      ),
      reason: 'People scroll past 90 names to find one.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Table caption="Two phones" size="small">
          <Thead>
            <Tr>
              <Th scope="col">Phone</Th>
              <Th scope="col">Price</Th>
              <Th scope="col">Weight</Th>
            </Tr>
          </Thead>
          <Tbody>
            {PHONES.map(({ name, price, weight }) => (
              <Tr key={name}>
                <Td>{name}</Td>
                <Td>{price}</Td>
                <Td>{weight}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      ),
      reason: 'In a table, the prices stand below each other. People compare them at a glance.',
    },
    dont: {
      show: () => (
        <List>
          {PHONES.map(({ name, price, weight, screen }) => (
            <ListItem key={name}>
              <ListItemLabel description={`Price ${price}, weight ${weight}, screen ${screen}`}>{name}</ListItemLabel>
            </ListItem>
          ))}
        </List>
      ),
      reason: 'The numbers hide in sentences, and people have to remember them.',
    },
  },
] satisfies Pair[];

const showOrders = (heading: string) =>
  function Orders() {
    return (
      <List>
        <ListHeading heading={heading} />
        <ListItem sublist>Desk lamp</ListItem>
        <ListItem sublist>Two bulbs</ListItem>
      </List>
    );
  };

export const content: PairGroups = {
  Headings: [
    {
      isFull: true,
      do: { show: showOrders('Your orders'), reason: 'People know what these things are before they read them.' },
      dont: { show: showOrders('Items'), reason: '“Items” is true for every list. Are they in the cart, or bought?' },
    },
  ],
  'Row text': [
    {
      isFull: true,
      do: {
        show: () => (
          <List>
            <ListItem>
              <ListItemLabel description="Tuesday, 2 PM">Project review</ListItemLabel>
            </ListItem>
            <ListItem>
              <ListItemLabel description="Thursday, 9:30 AM">Customer call</ListItemLabel>
            </ListItem>
          </List>
        ),
        reason: 'The name comes first, then the time, in every row.',
      },
      dont: {
        show: () => (
          <List>
            <ListItem>
              <ListItemLabel description="Tuesday, 2 PM">Project review</ListItemLabel>
            </ListItem>
            <ListItem>
              <ListItemLabel description="Customer call">Thursday, 9:30 AM</ListItemLabel>
            </ListItem>
          </List>
        ),
        reason: 'One row starts with a name, the next with a time. People read both twice.',
      },
    },
  ],
};
