import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
import { FlexGrid } from '../../../../packages/components/src/FlexGrid';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../packages/components/src/Grid';
import { Input } from '../../../../packages/components/src/Input';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import type { Pair } from '../components/Pairs';

const showForm = (isStretched: boolean) =>
  function Form() {
    return (
      <Grid columns={6} gap="spacing-component-medium">
        <GridItem span={6}>
          <FormControl>
            <FormLabel>Email</FormLabel>
            <Input type="email" />
          </FormControl>
        </GridItem>
        <GridItem span={6}>
          <Button fullWidth={isStretched}>Save</Button>
        </GridItem>
      </Grid>
    );
  };

const DISHES = [
  ['Lentil soup', '30 minutes'],
  ['Apple cake', '50 minutes'],
  ['Rice salad', '20 minutes'],
  ['Pancakes', '15 minutes'],
  ['Potato bread', '90 minutes'],
];

const showDishes = (columns: number) =>
  function Dishes() {
    return (
      <Grid columns={columns} gap="spacing-component-small">
        {DISHES.slice(0, columns === 2 ? 4 : 5).map(([name, time]) => (
          <div key={name}>
            <strong>{name}</strong>
            <Paragraph size="small">{time}</Paragraph>
          </div>
        ))}
      </Grid>
    );
  };

const showCards = (isLastRowFilled: boolean) =>
  function Cards() {
    return (
      <FlexGrid columns={2} gap="spacing-component-small" isLastRowFilled={isLastRowFilled}>
        {DISHES.slice(0, 3).map(([name, time]) => (
          <Card key={name}>
            <CardHeader>{name}</CardHeader>
            <CardBody>{time}</CardBody>
          </Card>
        ))}
      </FlexGrid>
    );
  };

export default [
  {
    isFull: true,
    do: { show: showDishes(2), reason: 'Two columns on a phone, and the words fit.' },
    dont: { show: showDishes(5), reason: 'With five columns, the words break.' },
  },
  {
    isFull: true,
    do: { show: showCards(false), reason: 'The last card keeps its size, and the empty place doesn’t hurt.' },
    dont: { show: showCards(true), reason: 'The last card is twice as wide, so it looks more important.' },
  },
  {
    isFull: true,
    do: { show: showForm(false), reason: 'The button is as wide as its word needs.' },
    dont: { show: showForm(true), reason: 'On a wide screen, a small word on a long bar is hard to spot as a button.' },
  },
] satisfies Pair[];
