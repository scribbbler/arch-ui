import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardFooter, CardHeader, CardMedia } from '../../../../packages/components/src/Card';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: (picture) => (
      <Card>
        <CardMedia src={picture} alt="" />
        <CardHeader>Team meeting</CardHeader>
        <CardBody>Friday, 14:00 to 15:00</CardBody>
        <CardFooter>
          <Button size="compact">Join</Button>
        </CardFooter>
      </Card>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Holds things that belong together.',
        find: '.superui-card',
        side: 'top',
      },
      {
        name: 'Media',
        need: 'optional',
        use: 'A picture on top or beside the text.',
        find: '.superui-card__media',
        side: 'end',
      },
      {
        name: 'Title',
        need: 'optional',
        use: 'Says what the card is about.',
        find: '.superui-card__header',
        side: 'start',
      },
      { name: 'Body', need: 'optional', use: 'The content.', find: '.superui-card__body', side: 'end' },
      {
        name: 'Footer',
        need: 'optional',
        use: 'Room for actions or a last detail.',
        find: '.superui-card__footer',
        side: 'start',
      },
    ],
  },
] satisfies AnatomyData;
