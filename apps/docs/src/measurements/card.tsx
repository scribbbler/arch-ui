import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardFooter, CardHeader } from '../../../../packages/components/src/Card';
import type { MeasureDrawing } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';

export default {
  from: 'Card, illustration-slot',
  width: 'xsmall',
  scale: 'medium',
  show: () => (
    <Card>
      <CardHeader heading="Bill" amount="$45.00" paragraph="Due May 2" illustration={<ExampleBadge name="money" size={56} />} />
      <CardFooter>
        <Button size="small">Pay</Button>
      </CardFooter>
    </Card>
  ),
  measures: [
    { name: 'Corners', find: '.superui-card', property: 'border-radius', area: 'corner', side: 'top' },
    {
      name: 'Side padding',
      find: '.superui-card .superui-card__header',
      property: 'padding-inline-start',
      area: 'start',
      side: 'top',
    },
    {
      name: 'Layer gap',
      find: '.superui-card .superui-card__text',
      property: 'gap',
      area: 'gap',
      side: 'start',
    },
    {
      name: 'Badge',
      find: '.superui-card__illustration.superui-illustration-slot--medium',
      property: 'inline-size',
      area: 'whole',
      side: 'end',
    },
    {
      name: 'Badge gap',
      find: '.superui-card .superui-card__header--layers',
      property: 'column-gap',
      area: 'gap',
      side: 'end',
    },
    {
      name: 'Bottom padding',
      find: '.superui-card .superui-card__footer',
      property: 'padding-block-end',
      area: 'bottom',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
