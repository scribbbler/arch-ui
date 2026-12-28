import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Card, CardBody, CardHeader, CardMedia } from '../../../../packages/components/src/Card';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import type { Pair } from '../components/Pairs';
import { useLake } from '../samples/card';
import '../samples/box.css';

function Trip(): React.ReactElement {
  return (
    <Card>
      <CardMedia src={useLake()} alt="" />
      <CardHeader>Five quiet lakes</CardHeader>
      <CardBody>By train, 2 days</CardBody>
    </Card>
  );
}

function TripInBox(): React.ReactElement {
  return (
    <Box padding="spacing-component-small" border="color-border-control" shadow="shadow-component-medium">
      <img src={useLake()} alt="" className="docs-box-picture" />
      <Label size="large">Five quiet lakes</Label>
      <Paragraph>By train, 2 days</Paragraph>
    </Box>
  );
}

const NOTE = 'We are closed on Monday.';

function Boxes({ count }: { count: number }): React.ReactElement {
  return (
    <Box padding="spacing-component-large" border="color-border-control" radius="radius-component-medium">
      {count > 1 ? <Boxes count={count - 1} /> : NOTE}
    </Box>
  );
}

const showNote = (color: string) =>
  function Note() {
    return (
      <Box padding="spacing-component-large" background="color-background-muted" color={color} radius="radius-component-medium">
        {NOTE}
      </Box>
    );
  };

export default [
  {
    isFull: true,
    do: { show: () => <Trip />, reason: 'A card already knows how a picture, a title and a text go together.' },
    dont: { show: () => <TripInBox />, reason: 'A box dressed up as a card. It looks like no other card on the page.' },
  },
  {
    isFull: true,
    do: { show: () => <Boxes count={1} />, reason: 'One box, and some air around the words.' },
    dont: { show: () => <Boxes count={4} />, reason: 'A box in a box in a box. The words have no room left.' },
  },
  {
    isFull: true,
    do: { show: showNote('color-text-default'), reason: 'Dark on light, or light on dark. Everyone can read it.' },
    dont: { show: showNote('color-text-disabled'), reason: 'Pale gray on gray. In the sun, the words are gone.' },
  },
] satisfies Pair[];
