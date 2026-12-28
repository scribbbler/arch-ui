import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SearchField } from '../../../../packages/components/src/SearchField';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/long-list.css';

const MESSAGES = ['Lunch on Friday?', 'The slides are ready', 'Invoice for March', 'Welcome to the team', 'Notes from today', 'Your new badge'];
const ORDERS = ['Order 9120', 'Order 9119', 'Order 9118', 'Order 9117', 'Order 9116', 'Order 9115'];

/** The first rows of a list that goes on below. */
const Cut = ({ names }: { names: string[] }) => (
  <div className="docs-cut-list">
    <List>
      {names.map((name) => (
        <ListItem key={name} sublist>
          {name}
        </ListItem>
      ))}
    </List>
  </div>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <SearchField aria-label="Search messages" value="invoice" onChange={nothing} />
          <Label size="small">12 of 10,000 messages</Label>
          <Cut names={['Invoice for March', 'Invoice for February', 'Invoice for January', 'A question about an invoice']} />
        </Stack>
      ),
      reason: 'One word, and 12 messages are left.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Label size="small">10,000 messages</Label>
          <Cut names={MESSAGES} />
        </Stack>
      ),
      reason: 'It scrolls quickly, but people still pass thousands of rows to find one.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <div>
            <Button size="small" kind="secondary">
              Export
            </Button>
          </div>
          <Cut names={ORDERS} />
        </Stack>
      ),
      reason: 'The button stands above the list, where people see it at once.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Cut names={ORDERS} />
          <Paragraph size="small">9,000 more rows, then the button “Export”</Paragraph>
        </Stack>
      ),
      reason: 'The button comes after the last row, and nobody gets there. A footer has the same problem.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Number of things': [
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-medium">
            <Label>10,000 messages</Label>
            <Cut names={MESSAGES} />
          </Stack>
        ),
        reason: 'People know how much there is, and look for another way than scrolling.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-medium">
            <Label>Messages</Label>
            <Cut names={MESSAGES} />
          </Stack>
        ),
        reason: 'The list never seems to end, and nobody knows why.',
      },
    },
  ],
};
