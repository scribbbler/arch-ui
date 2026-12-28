import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { DndList, type DndItem } from '../../../../packages/components/src/DndList';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

/** A list to sort. The name is also what screen readers call it. */
function Sorted({ name, labels, hasMoveButtons }: { name: string; labels: string[]; hasMoveButtons?: boolean }) {
  const [items, setItems] = useState<DndItem[]>(labels.map((label) => ({ id: label, label })));
  return (
    <Stack gap="spacing-component-small">
      <Label>{name}</Label>
      <DndList aria-label={name} items={items} onChange={setItems} hasMoveButtons={hasMoveButtons} />
    </Stack>
  );
}

const CHORES = ['Wash the car', 'Water the plants', 'Buy a lamp'];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => <Sorted name="Songs for the party" labels={['Rain on the roof', 'Morning coffee', 'Last train home']} />,
      reason: 'Which song comes first is up to people, so they can move it.',
    },
    dont: {
      show: () => <Sorted name="Contacts" labels={['Ada Reed', 'Mei Tanaka', 'Omar Haddad']} />,
      reason: 'Names have an order already, from A to Z. After a move, nobody finds them.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <Sorted name="This weekend" labels={CHORES} hasMoveButtons />,
      reason: 'Two arrows move a row with one press, for everyone who can’t drag.',
    },
    dont: {
      show: () => <Sorted name="This weekend" labels={CHORES} />,
      reason: 'With only a handle, a shaking hand or a small screen makes it hard.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Sorted name="Reading list" labels={['The long winter', 'A house by the sea']} />
          <Paragraph size="small">Saved</Paragraph>
        </Stack>
      ),
      reason: 'The new order is kept as soon as people let go.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Sorted name="Reading list" labels={['The long winter', 'A house by the sea']} />
          <div>
            <Button size="small">Save order</Button>
          </div>
        </Stack>
      ),
      reason: 'People close the page without the button, and the new order is gone.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => <Sorted name="Questions for the call" labels={['When do we start?', 'Who joins us?', 'What does it cost?']} />,
      reason: 'The whole list is in view, and any row is one short move away.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Label>Questions for the call</Label>
          <DndList aria-label="First rows" items={[{ id: '1', label: '1. When do we start?' }]} />
          <Paragraph size="small">46 more questions</Paragraph>
          <DndList aria-label="Last row" items={[{ id: '48', label: '48. What does it cost?' }]} />
        </Stack>
      ),
      reason: 'From row 48 to the top is a long way to drag.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Row names': [
    {
      isFull: true,
      do: {
        show: () => <Sorted name="Shopping" labels={['Milk', 'Bread', 'Eggs']} />,
        reason: 'One word for each row. People see at a glance what they move.',
      },
      dont: {
        show: () => (
          <Sorted
            name="Shopping"
            labels={['Remember to buy some more milk', 'Remember to buy some more bread', 'Remember to buy some more eggs']}
          />
        ),
        reason: 'All start the same, and the word that differs is cut off.',
      },
    },
  ],
};
