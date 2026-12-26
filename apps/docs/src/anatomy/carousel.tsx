import React from 'react';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
import { Carousel } from '../../../../packages/components/src/Carousel';
import { Heading } from '../../../../packages/components/src/Heading';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => (
      <Carousel
        label="Projects"
        header={
          <Heading level={3} size="small">
            Your projects
          </Heading>
        }
      >
        {['Website', 'Budget', 'Travel', 'Hiring', 'Report'].map((name) => (
          <Card key={name}>
            <CardHeader>{name}</CardHeader>
            <CardBody>Active</CardBody>
          </Card>
        ))}
      </Carousel>
    ),
    parts: [
      { name: 'Heading', need: 'optional', use: 'Names the row.', find: '.superui-carousel__heading', side: 'start' },
      {
        name: 'Controls',
        need: 'required',
        use: 'Go to the items before and after.',
        find: '.superui-carousel__controls',
        side: 'end',
      },
      { name: 'Item', need: 'required', use: 'One card or picture.', find: '.superui-carousel__item', side: 'start' },
    ],
  },
] satisfies AnatomyData;
