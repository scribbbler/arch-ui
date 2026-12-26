import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardFooter, CardHeader } from '../../../../packages/components/src/Card';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'small',
  show: () => (
    <Card>
      <CardHeader>Team meeting</CardHeader>
      <CardBody>Friday, 14:00 to 15:00</CardBody>
      <CardFooter>
        <Button size="compact">Join</Button>
      </CardFooter>
    </Card>
  ),
  measures: [
    { name: 'Corners', find: '.superui-card', property: 'border-radius', area: 'corner', side: 'top' },
    { name: 'Padding', find: '.superui-card__header', property: 'padding-inline-start', area: 'start', side: 'start' },
    {
      name: 'Space above the title',
      find: '.superui-card__header',
      property: 'padding-block-start',
      area: 'top',
      side: 'end',
    },
    {
      name: 'Footer padding',
      find: '.superui-card__footer',
      property: 'padding-block-end',
      area: 'bottom',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
